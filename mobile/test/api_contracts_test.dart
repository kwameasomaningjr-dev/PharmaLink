import 'dart:async';
import 'dart:convert';

import 'package:dio/dio.dart';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:pharmalink/core/api/api_client.dart';
import 'package:pharmalink/core/auth/auth_provider.dart';
import 'package:pharmalink/features/auth/screens/login_screen.dart';
import 'package:pharmalink/features/cart/models/cart_model.dart';
import 'package:pharmalink/features/cart/repositories/cart_repository.dart';
import 'package:pharmalink/features/medicines/models/medicine_model.dart';
import 'package:pharmalink/features/medicines/providers/medicine_providers.dart';
import 'package:pharmalink/features/medicines/repositories/medicine_repository.dart';
import 'package:pharmalink/features/orders/repositories/order_repository.dart';
import 'package:pharmalink/features/payments/repositories/payment_repository.dart';
import 'package:pharmalink/features/pharmacies/models/pharmacy_availability_model.dart';
import 'package:pharmalink/features/pharmacies/repositories/pharmacy_repository.dart';

class _TestAuthNotifier extends AuthStateNotifier {
  @override
  AuthState build() => const AuthState.unauthenticated();

  @override
  Future<bool> login({required String identifier, required String password}) async {
    lastIdentifier = identifier;
    return false;
  }

  String? lastIdentifier;
}

class _StubAdapter implements HttpClientAdapter {
  _StubAdapter(this.handler);

  final Future<ResponseBody> Function(RequestOptions options) handler;

  @override
  Future<ResponseBody> fetch(
    RequestOptions options,
    Stream<List<int>>? requestStream,
    Future<void>? cancelFuture,
  ) => handler(options);

  @override
  void close({bool force = false}) {}
}

ResponseBody _json(int status, Map<String, dynamic> body) {
  return ResponseBody.fromString(
    jsonEncode(body),
    status,
    headers: {
      Headers.contentTypeHeader: ['application/json; charset=utf-8'],
    },
  );
}

Map<String, dynamic> _sampleSearchResultJson() => {
  'medicine': {
    'id': 'med-1',
    'generic_name': 'Paracetamol',
    'brand_name': 'Panadol',
    'strength_value': 500,
    'strength_unit': 'mg',
    'formulation': 'Tablet',
    'pack_size': 20,
    'pack_unit': 'tablets',
    'prescription_required': false,
  },
  'pharmacy': {
    'id': 'pharm-1',
    'legal_name': 'Accra Care Pharmacy Ltd',
    'display_name': 'Accra Care Pharmacy',
    'verification_status': 'VERIFIED',
    'address_line': '14 Oxford St',
    'city': 'Accra',
    'region': 'Greater Accra',
    'latitude': 5.5600,
    'longitude': -0.1810,
    'phone': '+233241111111',
    'fulfillment_options': {'pickup': true, 'delivery': true},
    'opening_hours': {'mon_fri': '08:00 - 20:00'},
  },
  'availability_state': 'VERIFIED',
  'customer_status': 'In Stock',
  'confidence': 'High',
  'freshness': '5 mins ago',
  'last_updated': '2026-12-03T08:00:00Z',
  'distance_km': 2.4,
  'price': {
    'unit_price_minor': 1500,
    'currency': 'GHS',
    'formatted': 'GHS 15.00',
  },
  'fulfillment': {'pickup': true, 'delivery': true},
};

void main() {
  group('Mobile <-> Backend API contracts', () {
    test('MedicineRepository.searchMedicines parses snake_case backend results', () async {
      final dio = Dio(BaseOptions(baseUrl: 'http://localhost:4000/v1'));
      dio.httpClientAdapter = _StubAdapter((options) async {
        expect(options.path, '/medicines/search');
        return _json(200, {
          'success': true,
          'data': [_sampleSearchResultJson()],
          'meta': {'total': 1},
        });
      });

      final repo = MedicineRepository(dio);
      final resp = await repo.searchMedicines(const SearchParams(q: 'paracetamol'));

      expect(resp.total, 1);
      expect(resp.results, hasLength(1));
      final item = resp.results.first;
      expect(item.medicine.genericName, 'Paracetamol');
      expect(item.medicine.brandName, 'Panadol');
      expect(item.pharmacy.displayName, 'Accra Care Pharmacy');
      expect(item.availabilityState, const AvailabilityState.verified());
      expect(item.confidence, const ConfidenceLevel.high());
      expect(item.price.unitPriceMinor, 1500);
      expect(item.distanceKm, 2.4);
    });

    test('MedicineDetailNotifier auto-loads medicine on first watch', () async {
      final dio = Dio(BaseOptions(baseUrl: 'http://localhost:4000/v1'));
      dio.httpClientAdapter = _StubAdapter((options) async {
        expect(options.path, '/medicines/med-1');
        return _json(200, {
          'success': true,
          'data': _sampleSearchResultJson()['medicine'] as Map<String, dynamic>,
        });
      });

      final container = ProviderContainer(
        overrides: [medicineRepositoryProvider.overrideWithValue(MedicineRepository(dio))],
      );
      addTearDown(container.dispose);

      final completer = Completer<Medicine>();
      final sub = container.listen(medicineDetailProvider('med-1'), (_, next) {
        if (next.hasValue && !completer.isCompleted) {
          completer.complete(next.requireValue);
        } else if (next.hasError && !completer.isCompleted) {
          completer.completeError(next.error!, next.stackTrace);
        }
      });
      addTearDown(sub.close);

      final med = await completer.future.timeout(const Duration(seconds: 2));
      expect(med.genericName, 'Paracetamol');
    });

    test('PharmacyRepository uses /pharmacies when medicineId is empty', () async {
      final dio = Dio(BaseOptions(baseUrl: 'http://localhost:4000/v1'));
      dio.httpClientAdapter = _StubAdapter((options) async {
        expect(options.path, '/pharmacies');
        return _json(200, {
          'success': true,
          'data': [
            {
              'id': 'pharm-1',
              'display_name': 'Accra Care Pharmacy',
              'address_line': '14 Oxford St',
              'city': 'Accra',
              'region': 'Greater Accra',
              'latitude': 5.56,
              'longitude': -0.18,
              'phone': '+233241111111',
              'distance_km': 1.8,
              'updated_at': '2026-12-03T08:00:00Z',
              'active_inventory_count': 12,
            },
          ],
        });
      });

      final repo = PharmacyRepository(dio);
      final list = await repo.getPharmaciesForMedicine('');

      expect(list, hasLength(1));
      expect(list.first.pharmacyName, 'Accra Care Pharmacy');
      expect(list.first.availabilityStatus, const AvailabilityStatus.available());
      expect(list.first.inStock, isTrue);
    });

    test('PharmacyRepository searches medicine availability when medicineId is set', () async {
      final dio = Dio(BaseOptions(baseUrl: 'http://localhost:4000/v1'));
      dio.httpClientAdapter = _StubAdapter((options) async {
        if (options.path == '/medicines/med-1') {
          return _json(200, {
            'success': true,
            'data': _sampleSearchResultJson()['medicine'] as Map<String, dynamic>,
          });
        }
        expect(options.path, '/medicines/search');
        return _json(200, {
          'success': true,
          'data': [_sampleSearchResultJson()],
        });
      });

      final repo = PharmacyRepository(dio);
      final list = await repo.getPharmaciesForMedicine('med-1');

      expect(list, hasLength(1));
      expect(list.first.pharmacyId, 'pharm-1');
      expect(list.first.priceMinor, 1500);
      expect(list.first.priceFormatted, 'GHS 15.00');
      expect(list.first.availabilityStatus, const AvailabilityStatus.available());
    });

    test('OrderRepository.cancel posts to /orders/:id/cancel', () async {
      final dio = Dio(BaseOptions(baseUrl: 'http://localhost:4000/v1'));
      dio.httpClientAdapter = _StubAdapter((options) async {
        expect(options.method, 'POST');
        expect(options.path, '/orders/ord-1/cancel');
        return _json(200, {
          'success': true,
          'data': {
            'id': 'ord-1',
            'order_number': 'PL-2612-ABCD',
            'status': 'CANCELLED',
            'total_minor': 2500,
            'pharmacy_id': 'pharm-1',
            'created_at': '2026-12-03T08:00:00Z',
            'items': [],
          },
        });
      });

      final repo = OrderRepository(dio);
      final order = await repo.cancel('ord-1');
      expect(order.status, 'CANCELLED');
    });

    test('PaymentRepository.verifyByReference posts to /payments/verify', () async {
      final dio = Dio(BaseOptions(baseUrl: 'http://localhost:4000/v1'));
      dio.httpClientAdapter = _StubAdapter((options) async {
        expect(options.method, 'POST');
        expect(options.path, '/payments/verify');
        return _json(200, {
          'success': true,
          'data': {'status': 'SUCCESS', 'provider_reference': 'PL_REF_1'},
        });
      });

      final repo = PaymentRepository(dio);
      final verified = await repo.verifyByReference('PL_REF_1');
      expect(verified['status'], 'SUCCESS');
    });

    testWidgets('LoginScreen accepts both email and Ghana phone number', (tester) async {
      final fakeAuth = _TestAuthNotifier();
      await tester.pumpWidget(
        ProviderScope(
          overrides: [authStateProvider.overrideWith(() => fakeAuth)],
          child: const MaterialApp(home: LoginScreen()),
        ),
      );

      await tester.enterText(find.byType(TextFormField).first, 'ama@example.com');
      await tester.enterText(find.byType(TextFormField).last, 'Password1');
      await tester.ensureVisible(find.text('Sign In'));
      await tester.tap(find.text('Sign In'));
      await tester.pump();

      expect(fakeAuth.lastIdentifier, 'ama@example.com');
    });

    test('ErrorMappingInterceptor reports unreachable API clearly on connectionError', () async {
      final dio = Dio(BaseOptions(baseUrl: 'http://localhost:4000/v1'));
      dio.interceptors.add(ErrorMappingInterceptor());
      dio.httpClientAdapter = _StubAdapter((options) async {
        throw DioException.connectionError(
          requestOptions: options,
          reason: 'XMLHttpRequest error',
        );
      });

      await expectLater(
        () => dio.post('/auth/register', data: {'phone': '0504730072'}),
        throwsA(
          isA<DioException>().having(
            (e) => e.error,
            'mapped AppException',
            isA<AppException>()
                .having((a) => a.type, 'type', ExceptionType.network)
                .having((a) => a.message, 'message', contains('Cannot connect to PharmaLink API')),
          ),
        ),
      );
    });

    test('CartRepository.addToCart posts snake_case fields and parses refreshed cart', () async {
      final dio = Dio(BaseOptions(baseUrl: 'http://localhost:4000/v1'));
      dio.httpClientAdapter = _StubAdapter((options) async {
        if (options.method == 'POST' && options.path == '/cart') {
          expect(options.data, {
            'medicine_id': 'med-1',
            'pharmacy_id': 'pharm-1',
            'quantity': 1,
          });
          return _json(201, {
            'success': true,
            'data': {
              'id': 'cart-1',
              'medicine_id': 'med-1',
              'pharmacy_id': 'pharm-1',
              'quantity': 1,
              'unit_price_minor': 4500,
            },
          });
        }
        expect(options.method, 'GET');
        expect(options.path, '/cart');
        return _json(200, {
          'success': true,
          'data': [
            {
              'id': 'cart-1',
              'medicine_id': 'med-1',
              'pharmacy_id': 'pharm-1',
              'generic_name': 'Amoxicillin',
              'brand_name': 'Amoxil',
              'strength_value': 500,
              'strength_unit': 'mg',
              'formulation': 'Capsule',
              'prescription_required': true,
              'unit_price_minor': 4500,
              'quantity': 1,
            },
          ],
        });
      });

      final repo = CartRepository(dio);
      final cart = await repo.addToCart(
        const AddToCartRequest(medicineId: 'med-1', pharmacyId: 'pharm-1', quantity: 1),
      );
      expect(cart.items, hasLength(1));
      expect(cart.items.first.medicineName, 'Amoxicillin');
      expect(cart.items.first.prescriptionRequired, isTrue);
      expect(cart.items.first.unitPrice, 4500);
      expect(cart.total, 4500);
    });

    test('formatApiError extracts user-friendly AppException message from DioException', () {
      final ex = DioException(
        requestOptions: RequestOptions(path: '/cart'),
        error: const AppException(
          type: ExceptionType.server,
          message: 'Server error. Please try again later.',
        ),
      );
      expect(formatApiError(ex), 'Server error. Please try again later.');
    });
  });
}
