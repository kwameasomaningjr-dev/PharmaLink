// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'medicine_model.dart';

// **************************************************************************
// JsonSerializableGenerator
// **************************************************************************

_Medicine _$MedicineFromJson(Map<String, dynamic> json) => _Medicine(
  id: json['id'] as String,
  genericName: json['genericName'] as String,
  brandName: json['brandName'] as String?,
  strengthValue: (json['strengthValue'] as num?)?.toInt(),
  strengthUnit: json['strengthUnit'] as String?,
  formulation: json['formulation'] as String,
  packSize: (json['packSize'] as num?)?.toInt(),
  packUnit: json['packUnit'] as String?,
  prescriptionRequired: json['prescriptionRequired'] as bool,
);

Map<String, dynamic> _$MedicineToJson(_Medicine instance) => <String, dynamic>{
  'id': instance.id,
  'genericName': instance.genericName,
  'brandName': instance.brandName,
  'strengthValue': instance.strengthValue,
  'strengthUnit': instance.strengthUnit,
  'formulation': instance.formulation,
  'packSize': instance.packSize,
  'packUnit': instance.packUnit,
  'prescriptionRequired': instance.prescriptionRequired,
};

_Pharmacy _$PharmacyFromJson(Map<String, dynamic> json) => _Pharmacy(
  id: json['id'] as String,
  legalName: json['legalName'] as String,
  displayName: json['displayName'] as String,
  verificationStatus: json['verificationStatus'] as String,
  addressLine: json['addressLine'] as String,
  city: json['city'] as String,
  region: json['region'] as String,
  latitude: (json['latitude'] as num).toDouble(),
  longitude: (json['longitude'] as num).toDouble(),
  phone: json['phone'] as String,
  fulfillmentOptions: json['fulfillmentOptions'] as Map<String, dynamic>,
  openingHours: json['openingHours'] as Map<String, dynamic>,
);

Map<String, dynamic> _$PharmacyToJson(_Pharmacy instance) => <String, dynamic>{
  'id': instance.id,
  'legalName': instance.legalName,
  'displayName': instance.displayName,
  'verificationStatus': instance.verificationStatus,
  'addressLine': instance.addressLine,
  'city': instance.city,
  'region': instance.region,
  'latitude': instance.latitude,
  'longitude': instance.longitude,
  'phone': instance.phone,
  'fulfillmentOptions': instance.fulfillmentOptions,
  'openingHours': instance.openingHours,
};

_SearchResultItem _$SearchResultItemFromJson(Map<String, dynamic> json) =>
    _SearchResultItem(
      medicine: Medicine.fromJson(json['medicine'] as Map<String, dynamic>),
      pharmacy: Pharmacy.fromJson(json['pharmacy'] as Map<String, dynamic>),
      availabilityState: AvailabilityState.fromJson(
        json['availabilityState'] as Map<String, dynamic>,
      ),
      customerStatus: json['customerStatus'] as String,
      confidence: ConfidenceLevel.fromJson(
        json['confidence'] as Map<String, dynamic>,
      ),
      freshness: json['freshness'] as String,
      lastUpdated: json['lastUpdated'] as String,
      distanceKm: (json['distanceKm'] as num?)?.toDouble(),
      price: Price.fromJson(json['price'] as Map<String, dynamic>),
      fulfillment: Fulfillment.fromJson(
        json['fulfillment'] as Map<String, dynamic>,
      ),
    );

Map<String, dynamic> _$SearchResultItemToJson(_SearchResultItem instance) =>
    <String, dynamic>{
      'medicine': instance.medicine,
      'pharmacy': instance.pharmacy,
      'availabilityState': instance.availabilityState,
      'customerStatus': instance.customerStatus,
      'confidence': instance.confidence,
      'freshness': instance.freshness,
      'lastUpdated': instance.lastUpdated,
      'distanceKm': instance.distanceKm,
      'price': instance.price,
      'fulfillment': instance.fulfillment,
    };

Verified _$VerifiedFromJson(Map<String, dynamic> json) =>
    Verified($type: json['runtimeType'] as String?);

Map<String, dynamic> _$VerifiedToJson(Verified instance) => <String, dynamic>{
  'runtimeType': instance.$type,
};

Likely _$LikelyFromJson(Map<String, dynamic> json) =>
    Likely($type: json['runtimeType'] as String?);

Map<String, dynamic> _$LikelyToJson(Likely instance) => <String, dynamic>{
  'runtimeType': instance.$type,
};

Uncertain _$UncertainFromJson(Map<String, dynamic> json) =>
    Uncertain($type: json['runtimeType'] as String?);

Map<String, dynamic> _$UncertainToJson(Uncertain instance) => <String, dynamic>{
  'runtimeType': instance.$type,
};

Unavailable _$UnavailableFromJson(Map<String, dynamic> json) =>
    Unavailable($type: json['runtimeType'] as String?);

Map<String, dynamic> _$UnavailableToJson(Unavailable instance) =>
    <String, dynamic>{'runtimeType': instance.$type};

High _$HighFromJson(Map<String, dynamic> json) =>
    High($type: json['runtimeType'] as String?);

Map<String, dynamic> _$HighToJson(High instance) => <String, dynamic>{
  'runtimeType': instance.$type,
};

Medium _$MediumFromJson(Map<String, dynamic> json) =>
    Medium($type: json['runtimeType'] as String?);

Map<String, dynamic> _$MediumToJson(Medium instance) => <String, dynamic>{
  'runtimeType': instance.$type,
};

Low _$LowFromJson(Map<String, dynamic> json) =>
    Low($type: json['runtimeType'] as String?);

Map<String, dynamic> _$LowToJson(Low instance) => <String, dynamic>{
  'runtimeType': instance.$type,
};

None _$NoneFromJson(Map<String, dynamic> json) =>
    None($type: json['runtimeType'] as String?);

Map<String, dynamic> _$NoneToJson(None instance) => <String, dynamic>{
  'runtimeType': instance.$type,
};

_Price _$PriceFromJson(Map<String, dynamic> json) => _Price(
  unitPriceMinor: (json['unitPriceMinor'] as num).toInt(),
  currency: json['currency'] as String,
  formatted: json['formatted'] as String,
);

Map<String, dynamic> _$PriceToJson(_Price instance) => <String, dynamic>{
  'unitPriceMinor': instance.unitPriceMinor,
  'currency': instance.currency,
  'formatted': instance.formatted,
};

_Fulfillment _$FulfillmentFromJson(Map<String, dynamic> json) => _Fulfillment(
  pickup: json['pickup'] as bool,
  delivery: json['delivery'] as bool,
);

Map<String, dynamic> _$FulfillmentToJson(_Fulfillment instance) =>
    <String, dynamic>{'pickup': instance.pickup, 'delivery': instance.delivery};

_SearchResponse _$SearchResponseFromJson(Map<String, dynamic> json) =>
    _SearchResponse(
      results: (json['results'] as List<dynamic>)
          .map((e) => SearchResultItem.fromJson(e as Map<String, dynamic>))
          .toList(),
      total: (json['total'] as num).toInt(),
    );

Map<String, dynamic> _$SearchResponseToJson(_SearchResponse instance) =>
    <String, dynamic>{'results': instance.results, 'total': instance.total};
