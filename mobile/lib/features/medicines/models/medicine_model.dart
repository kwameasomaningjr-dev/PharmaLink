import 'dart:convert';

import 'package:freezed_annotation/freezed_annotation.dart';

part 'medicine_model.freezed.dart';
part 'medicine_model.g.dart';

@freezed
abstract class Medicine with _$Medicine {
  const factory Medicine({
    required String id,
    required String genericName,
    String? brandName,
    int? strengthValue,
    String? strengthUnit,
    required String formulation,
    int? packSize,
    String? packUnit,
    required bool prescriptionRequired,
  }) = _Medicine;

  factory Medicine.fromJson(Map<String, dynamic> json) => Medicine(
    id: '${json['id'] ?? ''}',
    genericName: '${json['generic_name'] ?? json['genericName'] ?? ''}',
    brandName: (json['brand_name'] ?? json['brandName']) as String?,
    strengthValue: _asIntOrNull(json['strength_value'] ?? json['strengthValue']),
    strengthUnit: (json['strength_unit'] ?? json['strengthUnit']) as String?,
    formulation: '${json['formulation'] ?? ''}',
    packSize: _asIntOrNull(json['pack_size'] ?? json['packSize']),
    packUnit: (json['pack_unit'] ?? json['packUnit']) as String?,
    prescriptionRequired:
        (json['prescription_required'] ?? json['prescriptionRequired'])
            as bool? ??
        false,
  );
}

@freezed
abstract class Pharmacy with _$Pharmacy {
  const factory Pharmacy({
    required String id,
    required String legalName,
    required String displayName,
    required String verificationStatus,
    required String addressLine,
    required String city,
    required String region,
    required double latitude,
    required double longitude,
    required String phone,
    required Map<String, dynamic> fulfillmentOptions,
    required Map<String, dynamic> openingHours,
  }) = _Pharmacy;

  factory Pharmacy.fromJson(Map<String, dynamic> json) => Pharmacy(
    id: '${json['id'] ?? ''}',
    legalName: '${json['legal_name'] ?? json['legalName'] ?? ''}',
    displayName: '${json['display_name'] ?? json['displayName'] ?? ''}',
    verificationStatus:
        '${json['verification_status'] ?? json['verificationStatus'] ?? 'VERIFIED'}',
    addressLine: '${json['address_line'] ?? json['addressLine'] ?? ''}',
    city: '${json['city'] ?? ''}',
    region: '${json['region'] ?? ''}',
    latitude: _asDouble(json['latitude']),
    longitude: _asDouble(json['longitude']),
    phone: '${json['phone'] ?? ''}',
    fulfillmentOptions: _asStringMap(
      json['fulfillment_options'] ?? json['fulfillmentOptions'],
    ),
    openingHours: _asStringMap(json['opening_hours'] ?? json['openingHours']),
  );
}

@freezed
abstract class SearchResultItem with _$SearchResultItem {
  const factory SearchResultItem({
    required Medicine medicine,
    required Pharmacy pharmacy,
    required AvailabilityState availabilityState,
    required String customerStatus,
    required ConfidenceLevel confidence,
    required String freshness,
    required String lastUpdated,
    required double? distanceKm,
    required Price price,
    required Fulfillment fulfillment,
  }) = _SearchResultItem;

  factory SearchResultItem.fromJson(Map<String, dynamic> json) =>
      SearchResultItem(
        medicine: Medicine.fromJson(
          Map<String, dynamic>.from(json['medicine'] as Map),
        ),
        pharmacy: Pharmacy.fromJson(
          Map<String, dynamic>.from(json['pharmacy'] as Map),
        ),
        availabilityState: AvailabilityState.fromBackend(
          json['availability_state'] ?? json['availabilityState'],
        ),
        customerStatus:
            '${json['customer_status'] ?? json['customerStatus'] ?? ''}',
        confidence: ConfidenceLevel.fromBackend(json['confidence']),
        freshness: '${json['freshness'] ?? ''}',
        lastUpdated: '${json['last_updated'] ?? json['lastUpdated'] ?? ''}',
        distanceKm: _asDoubleOrNull(json['distance_km'] ?? json['distanceKm']),
        price: Price.fromJson(Map<String, dynamic>.from(json['price'] as Map)),
        fulfillment: Fulfillment.fromJson(
          Map<String, dynamic>.from(json['fulfillment'] as Map),
        ),
      );
}

@freezed
abstract class AvailabilityState with _$AvailabilityState {
  const factory AvailabilityState.verified() = Verified;
  const factory AvailabilityState.likely() = Likely;
  const factory AvailabilityState.uncertain() = Uncertain;
  const factory AvailabilityState.unavailable() = Unavailable;

  factory AvailabilityState.fromJson(Map<String, dynamic> json) =>
      _$AvailabilityStateFromJson(json);

  factory AvailabilityState.fromBackend(dynamic value) {
    if (value is Map<String, dynamic>) {
      return AvailabilityState.fromJson(value);
    }
    switch ('${value ?? ''}'.toUpperCase()) {
      case 'VERIFIED':
        return const AvailabilityState.verified();
      case 'LIKELY':
        return const AvailabilityState.likely();
      case 'UNCERTAIN':
        return const AvailabilityState.uncertain();
      default:
        return const AvailabilityState.unavailable();
    }
  }
}

@freezed
abstract class ConfidenceLevel with _$ConfidenceLevel {
  const factory ConfidenceLevel.high() = High;
  const factory ConfidenceLevel.medium() = Medium;
  const factory ConfidenceLevel.low() = Low;
  const factory ConfidenceLevel.none() = None;

  factory ConfidenceLevel.fromJson(Map<String, dynamic> json) =>
      _$ConfidenceLevelFromJson(json);

  factory ConfidenceLevel.fromBackend(dynamic value) {
    if (value is Map<String, dynamic>) {
      return ConfidenceLevel.fromJson(value);
    }
    switch ('${value ?? ''}'.toLowerCase()) {
      case 'high':
        return const ConfidenceLevel.high();
      case 'medium':
        return const ConfidenceLevel.medium();
      case 'low':
        return const ConfidenceLevel.low();
      default:
        return const ConfidenceLevel.none();
    }
  }
}

@freezed
abstract class Price with _$Price {
  const factory Price({
    required int unitPriceMinor,
    required String currency,
    required String formatted,
  }) = _Price;

  factory Price.fromJson(Map<String, dynamic> json) {
    final minor =
        _asIntOrNull(json['unit_price_minor'] ?? json['unitPriceMinor']) ?? 0;
    return Price(
      unitPriceMinor: minor,
      currency: '${json['currency'] ?? 'GHS'}',
      formatted:
          '${json['formatted'] ?? 'GHS ${(minor / 100).toStringAsFixed(2)}'}',
    );
  }
}

@freezed
abstract class Fulfillment with _$Fulfillment {
  const factory Fulfillment({
    required bool pickup,
    required bool delivery,
  }) = _Fulfillment;

  factory Fulfillment.fromJson(Map<String, dynamic> json) => _$FulfillmentFromJson(json);
}

@freezed
abstract class SearchResponse with _$SearchResponse {
  const factory SearchResponse({
    required List<SearchResultItem> results,
    required int total,
  }) = _SearchResponse;

  factory SearchResponse.fromJson(Map<String, dynamic> json) => _$SearchResponseFromJson(json);
}

@freezed
abstract class SearchParams with _$SearchParams {
  const SearchParams._();

  const factory SearchParams({
    String? q,
    String? pharmacyId,
    double? latitude,
    double? longitude,
    double? radiusKm,
    String? fulfillmentType,
    int? page,
    int? limit,
  }) = _SearchParams;
}

/// Extension to add query parameter conversion to SearchParams
extension SearchParamsX on SearchParams {
  Map<String, dynamic> toQueryParameters() {
    final map = <String, dynamic>{};
    if (q != null && q!.isNotEmpty) map['q'] = q!;
    if (pharmacyId != null) map['pharmacy_id'] = pharmacyId!;
    if (latitude != null) map['latitude'] = latitude!;
    if (longitude != null) map['longitude'] = longitude!;
    if (radiusKm != null) map['radius_km'] = radiusKm!;
    if (fulfillmentType != null) map['fulfillment_type'] = fulfillmentType!;
    if (page != null) map['page'] = page!;
    if (limit != null) map['limit'] = limit!;
    return map;
  }
}

int? _asIntOrNull(dynamic value) {
  if (value == null) return null;
  if (value is num) return value.toInt();
  return int.tryParse('$value');
}

double _asDouble(dynamic value) => _asDoubleOrNull(value) ?? 0.0;

double? _asDoubleOrNull(dynamic value) {
  if (value == null) return null;
  if (value is num) return value.toDouble();
  return double.tryParse('$value');
}

Map<String, dynamic> _asStringMap(dynamic value) {
  if (value is Map<String, dynamic>) return value;
  if (value is Map) return Map<String, dynamic>.from(value);
  if (value is String && value.isNotEmpty) {
    try {
      final decoded = jsonDecode(value);
      if (decoded is Map) return Map<String, dynamic>.from(decoded);
    } catch (_) {}
  }
  return const {};
}
