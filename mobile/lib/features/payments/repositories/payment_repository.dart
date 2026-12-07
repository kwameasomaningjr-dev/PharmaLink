import 'package:dio/dio.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:pharmalink/core/api/api_client.dart';

final paymentRepositoryProvider = Provider(
  (ref) => PaymentRepository(ref.watch(dioProvider)),
);

class PaymentRepository {
  const PaymentRepository(this._dio);
  final Dio _dio;

  Future<Map<String, dynamic>> initiate({
    required String orderId,
    required String phone,
    required String provider,
    required String idempotencyKey,
  }) async {
    final response = await _dio.post(
      '/payments/orders/$orderId/payments',
      data: {
        'idempotency_key': idempotencyKey,
        'mobile_money': {'phone': phone, 'provider': provider},
      },
      options: Options(headers: {'Idempotency-Key': idempotencyKey}),
    );
    return Map<String, dynamic>.from(response.data['data'] as Map);
  }

  Future<Map<String, dynamic>> status(String paymentId) async {
    final response = await _dio.get('/payments/$paymentId');
    return Map<String, dynamic>.from(response.data['data'] as Map);
  }

  Future<Map<String, dynamic>> verifyByReference(String reference) async {
    final response = await _dio.post(
      '/payments/verify',
      data: {'reference': reference},
    );
    return Map<String, dynamic>.from(response.data['data'] as Map);
  }
}
