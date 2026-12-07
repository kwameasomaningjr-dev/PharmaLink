// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'pharmacy_availability_model.dart';

// **************************************************************************
// JsonSerializableGenerator
// **************************************************************************

_PharmacyAvailability _$PharmacyAvailabilityFromJson(
  Map<String, dynamic> json,
) => _PharmacyAvailability(
  pharmacyId: json['pharmacyId'] as String,
  pharmacyName: json['pharmacyName'] as String,
  addressLine: json['addressLine'] as String,
  city: json['city'] as String,
  region: json['region'] as String,
  latitude: (json['latitude'] as num).toDouble(),
  longitude: (json['longitude'] as num).toDouble(),
  phone: json['phone'] as String,
  distanceKm: (json['distanceKm'] as num?)?.toDouble(),
  availabilityStatus: AvailabilityStatus.fromJson(
    json['availabilityStatus'] as Map<String, dynamic>,
  ),
  lastUpdated: json['lastUpdated'] as String,
  priceMinor: (json['priceMinor'] as num?)?.toInt(),
  priceFormatted: json['priceFormatted'] as String?,
  inStock: json['inStock'] as bool?,
);

Map<String, dynamic> _$PharmacyAvailabilityToJson(
  _PharmacyAvailability instance,
) => <String, dynamic>{
  'pharmacyId': instance.pharmacyId,
  'pharmacyName': instance.pharmacyName,
  'addressLine': instance.addressLine,
  'city': instance.city,
  'region': instance.region,
  'latitude': instance.latitude,
  'longitude': instance.longitude,
  'phone': instance.phone,
  'distanceKm': instance.distanceKm,
  'availabilityStatus': instance.availabilityStatus,
  'lastUpdated': instance.lastUpdated,
  'priceMinor': instance.priceMinor,
  'priceFormatted': instance.priceFormatted,
  'inStock': instance.inStock,
};

Available _$AvailableFromJson(Map<String, dynamic> json) =>
    Available($type: json['runtimeType'] as String?);

Map<String, dynamic> _$AvailableToJson(Available instance) => <String, dynamic>{
  'runtimeType': instance.$type,
};

Limited _$LimitedFromJson(Map<String, dynamic> json) =>
    Limited($type: json['runtimeType'] as String?);

Map<String, dynamic> _$LimitedToJson(Limited instance) => <String, dynamic>{
  'runtimeType': instance.$type,
};

OutOfStock _$OutOfStockFromJson(Map<String, dynamic> json) =>
    OutOfStock($type: json['runtimeType'] as String?);

Map<String, dynamic> _$OutOfStockToJson(OutOfStock instance) =>
    <String, dynamic>{'runtimeType': instance.$type};

Unknown _$UnknownFromJson(Map<String, dynamic> json) =>
    Unknown($type: json['runtimeType'] as String?);

Map<String, dynamic> _$UnknownToJson(Unknown instance) => <String, dynamic>{
  'runtimeType': instance.$type,
};
