import 'package:dio/dio.dart';
import 'package:pharmalink/core/api/api_client.dart';
import 'package:pharmalink/features/pharmacies/models/pharmacy_availability_model.dart';
import 'package:riverpod_annotation/riverpod_annotation.dart';

part 'pharmacy_repository.g.dart';

@riverpod
PharmacyRepository pharmacyRepository(Ref ref) {
  final dio = ref.watch(dioProvider);
  return PharmacyRepository(dio);
}

class PharmacyRepository {
  final Dio _dio;

  PharmacyRepository(this._dio);

  /// Get pharmacies nearby (or carrying a specific medicine when [medicineId] is provided)
  Future<List<PharmacyAvailability>> getPharmaciesForMedicine(
    String medicineId, {
    double? latitude,
    double? longitude,
    double radiusKm = 10.0,
    int limit = 20,
  }) async {
    final trimmedId = medicineId.trim();
    if (trimmedId.isNotEmpty) {
      String? medicineQuery;
      try {
        final medResp = await _dio.get('/medicines/$trimmedId');
        final medData = medResp.data['data'];
        if (medData is Map) {
          medicineQuery =
              (medData['generic_name'] ?? medData['genericName'])?.toString();
        }
      } catch (_) {
        // Proceed with unfiltered search and match by medicineId below.
      }

      final searchResp = await _dio.get(
        '/medicines/search',
        queryParameters: {
          if (medicineQuery != null && medicineQuery.isNotEmpty)
            'q': medicineQuery,
          if (latitude != null && longitude != null) ...{
            'latitude': latitude,
            'longitude': longitude,
          },
          'radius_km': radiusKm,
          'limit': limit,
        },
      );

      final rows = (searchResp.data['data'] as List? ?? const []);
      return rows
          .whereType<Map>()
          .map((raw) => Map<String, dynamic>.from(raw))
          .where((item) {
            final med = item['medicine'];
            return med is Map && '${med['id']}' == trimmedId;
          })
          .map(_fromSearchResultJson)
          .toList();
    }

    final queryParams = <String, dynamic>{};
    if (latitude != null && longitude != null) {
      queryParams['latitude'] = latitude;
      queryParams['longitude'] = longitude;
    }

    final response = await _dio.get(
      '/pharmacies',
      queryParameters: queryParams.isEmpty ? null : queryParams,
    );

    if (response.statusCode == 200) {
      final data = response.data as Map<String, dynamic>;
      final results = (data['data'] as List? ?? const []);
      return results
          .whereType<Map>()
          .map((item) => _fromPharmacyJson(Map<String, dynamic>.from(item)))
          .where(
            (p) => p.distanceKm == null || p.distanceKm! <= radiusKm,
          )
          .take(limit)
          .toList();
    }

    throw Exception('Failed to load pharmacies: ${response.statusCode}');
  }

  PharmacyAvailability _fromPharmacyJson(Map<String, dynamic> json) {
    final activeCount =
        (json['active_inventory_count'] as num?)?.toInt() ?? 0;
    return PharmacyAvailability(
      pharmacyId: '${json['id'] ?? ''}',
      pharmacyName: '${json['display_name'] ?? json['legal_name'] ?? ''}',
      addressLine: '${json['address_line'] ?? ''}',
      city: '${json['city'] ?? ''}',
      region: '${json['region'] ?? ''}',
      latitude: (json['latitude'] as num?)?.toDouble() ?? 0.0,
      longitude: (json['longitude'] as num?)?.toDouble() ?? 0.0,
      phone: '${json['phone'] ?? ''}',
      distanceKm: (json['distance_km'] as num?)?.toDouble(),
      availabilityStatus: activeCount > 0
          ? const AvailabilityStatus.available()
          : const AvailabilityStatus.unknown(),
      lastUpdated: '${json['updated_at'] ?? json['created_at'] ?? ''}',
      priceMinor: null,
      priceFormatted: null,
      inStock: activeCount > 0,
    );
  }

  PharmacyAvailability _fromSearchResultJson(Map<String, dynamic> json) {
    final pharmacy = json['pharmacy'] is Map
        ? Map<String, dynamic>.from(json['pharmacy'] as Map)
        : const <String, dynamic>{};
    final price = json['price'] is Map
        ? Map<String, dynamic>.from(json['price'] as Map)
        : const <String, dynamic>{};
    final state = '${json['availability_state'] ?? ''}'.toUpperCase();
    final availabilityStatus = switch (state) {
      'VERIFIED' => const AvailabilityStatus.available(),
      'LIKELY' || 'UNCERTAIN' => const AvailabilityStatus.limited(),
      'UNAVAILABLE' => const AvailabilityStatus.outOfStock(),
      _ => const AvailabilityStatus.unknown(),
    };
    final priceMinor = (price['unit_price_minor'] as num?)?.toInt();

    return PharmacyAvailability(
      pharmacyId: '${pharmacy['id'] ?? ''}',
      pharmacyName:
          '${pharmacy['display_name'] ?? pharmacy['legal_name'] ?? ''}',
      addressLine: '${pharmacy['address_line'] ?? ''}',
      city: '${pharmacy['city'] ?? ''}',
      region: '${pharmacy['region'] ?? ''}',
      latitude: (pharmacy['latitude'] as num?)?.toDouble() ?? 0.0,
      longitude: (pharmacy['longitude'] as num?)?.toDouble() ?? 0.0,
      phone: '${pharmacy['phone'] ?? ''}',
      distanceKm: (json['distance_km'] as num?)?.toDouble(),
      availabilityStatus: availabilityStatus,
      lastUpdated: '${json['last_updated'] ?? ''}',
      priceMinor: priceMinor,
      priceFormatted: price['formatted']?.toString(),
      inStock: state != 'UNAVAILABLE',
    );
  }

  /// Get a single pharmacy by ID
  Future<Map<String, dynamic>> getPharmacyById(String pharmacyId) async {
    final response = await _dio.get('/pharmacies/$pharmacyId');

    if (response.statusCode == 200) {
      return response.data['data'] as Map<String, dynamic>;
    }

    throw Exception('Failed to load pharmacy: ${response.statusCode}');
  }
}
