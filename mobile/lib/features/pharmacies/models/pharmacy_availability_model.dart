import 'package:freezed_annotation/freezed_annotation.dart';

part 'pharmacy_availability_model.freezed.dart';
part 'pharmacy_availability_model.g.dart';

@freezed
abstract class PharmacyAvailability with _$PharmacyAvailability {
  const factory PharmacyAvailability({
    required String pharmacyId,
    required String pharmacyName,
    required String addressLine,
    required String city,
    required String region,
    required double latitude,
    required double longitude,
    required String phone,
    required double? distanceKm,
    required AvailabilityStatus availabilityStatus,
    required String lastUpdated,
    required int? priceMinor,
    required String? priceFormatted,
    required bool? inStock,
  }) = _PharmacyAvailability;

  factory PharmacyAvailability.fromJson(Map<String, dynamic> json) =>
      _$PharmacyAvailabilityFromJson(json);
}

@freezed
abstract class AvailabilityStatus with _$AvailabilityStatus {
  const factory AvailabilityStatus.available() = Available;
  const factory AvailabilityStatus.limited() = Limited;
  const factory AvailabilityStatus.outOfStock() = OutOfStock;
  const factory AvailabilityStatus.unknown() = Unknown;

  factory AvailabilityStatus.fromJson(Map<String, dynamic> json) =>
      _$AvailabilityStatusFromJson(json);
}
