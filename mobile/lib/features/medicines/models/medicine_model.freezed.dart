// GENERATED CODE - DO NOT MODIFY BY HAND
// coverage:ignore-file
// ignore_for_file: type=lint, type=warning, deprecated_member_use, deprecated_member_use_from_same_package
// ignore_for_file: unused_element, deprecated_member_use, deprecated_member_use_from_same_package, use_function_type_syntax_for_parameters, unnecessary_const, avoid_init_to_null, invalid_override_different_default_values_named, prefer_expression_function_bodies, annotate_overrides, invalid_annotation_target, unnecessary_question_mark

part of 'medicine_model.dart';

// **************************************************************************
// FreezedGenerator
// **************************************************************************

// GENERATED CODE - DO NOT MODIFY BY HAND
// dart format off
T _$identity<T>(T value) => value;

/// @nodoc
mixin _$Medicine {

 String get id; String get genericName; String? get brandName; int? get strengthValue; String? get strengthUnit; String get formulation; int? get packSize; String? get packUnit; bool get prescriptionRequired;
/// Create a copy of Medicine
/// with the given fields replaced by the non-null parameter values.
@JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
$MedicineCopyWith<Medicine> get copyWith => _$MedicineCopyWithImpl<Medicine>(this as Medicine, _$identity);

  /// Serializes this Medicine to a JSON map.
  Map<String, dynamic> toJson();


@override
bool operator ==(Object other) {
  final _this = this as Medicine;
  return identical(this, other) || (other.runtimeType == runtimeType&&other is Medicine&&(identical(other.id, _this.id) || other.id == _this.id)&&(identical(other.genericName, _this.genericName) || other.genericName == _this.genericName)&&(identical(other.brandName, _this.brandName) || other.brandName == _this.brandName)&&(identical(other.strengthValue, _this.strengthValue) || other.strengthValue == _this.strengthValue)&&(identical(other.strengthUnit, _this.strengthUnit) || other.strengthUnit == _this.strengthUnit)&&(identical(other.formulation, _this.formulation) || other.formulation == _this.formulation)&&(identical(other.packSize, _this.packSize) || other.packSize == _this.packSize)&&(identical(other.packUnit, _this.packUnit) || other.packUnit == _this.packUnit)&&(identical(other.prescriptionRequired, _this.prescriptionRequired) || other.prescriptionRequired == _this.prescriptionRequired));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
  final _this = this as Medicine;
  return Object.hash(runtimeType,_this.id,_this.genericName,_this.brandName,_this.strengthValue,_this.strengthUnit,_this.formulation,_this.packSize,_this.packUnit,_this.prescriptionRequired);
}

@override
String toString() {
  final _this = this as Medicine;
  return 'Medicine(id: ${_this.id}, genericName: ${_this.genericName}, brandName: ${_this.brandName}, strengthValue: ${_this.strengthValue}, strengthUnit: ${_this.strengthUnit}, formulation: ${_this.formulation}, packSize: ${_this.packSize}, packUnit: ${_this.packUnit}, prescriptionRequired: ${_this.prescriptionRequired})';
}


}

/// @nodoc
abstract mixin class $MedicineCopyWith<$Res>  {
  factory $MedicineCopyWith(Medicine value, $Res Function(Medicine) _then) = _$MedicineCopyWithImpl;
@useResult
$Res call({
 String id, String genericName, String? brandName, int? strengthValue, String? strengthUnit, String formulation, int? packSize, String? packUnit, bool prescriptionRequired
});




}
/// @nodoc
class _$MedicineCopyWithImpl<$Res>
    implements $MedicineCopyWith<$Res> {
  _$MedicineCopyWithImpl(this._self, this._then);

  final Medicine _self;
  final $Res Function(Medicine) _then;

/// Create a copy of Medicine
/// with the given fields replaced by the non-null parameter values.
@pragma('vm:prefer-inline') @override $Res call({Object? id = null,Object? genericName = null,Object? brandName = freezed,Object? strengthValue = freezed,Object? strengthUnit = freezed,Object? formulation = null,Object? packSize = freezed,Object? packUnit = freezed,Object? prescriptionRequired = null,}) {
  return _then(Medicine(
id: null == id ? _self.id : id // ignore: cast_nullable_to_non_nullable
as String,genericName: null == genericName ? _self.genericName : genericName // ignore: cast_nullable_to_non_nullable
as String,brandName: freezed == brandName ? _self.brandName : brandName // ignore: cast_nullable_to_non_nullable
as String?,strengthValue: freezed == strengthValue ? _self.strengthValue : strengthValue // ignore: cast_nullable_to_non_nullable
as int?,strengthUnit: freezed == strengthUnit ? _self.strengthUnit : strengthUnit // ignore: cast_nullable_to_non_nullable
as String?,formulation: null == formulation ? _self.formulation : formulation // ignore: cast_nullable_to_non_nullable
as String,packSize: freezed == packSize ? _self.packSize : packSize // ignore: cast_nullable_to_non_nullable
as int?,packUnit: freezed == packUnit ? _self.packUnit : packUnit // ignore: cast_nullable_to_non_nullable
as String?,prescriptionRequired: null == prescriptionRequired ? _self.prescriptionRequired : prescriptionRequired // ignore: cast_nullable_to_non_nullable
as bool,
  ));
}

}


/// Adds pattern-matching-related methods to [Medicine].
extension MedicinePatterns on Medicine {
/// A variant of `map` that fallback to returning `orElse`.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case _:
///     return orElse();
/// }
/// ```

@optionalTypeArgs TResult maybeMap<TResult extends Object?>(TResult Function( _Medicine value)?  $default,{required TResult orElse(),}){
final _that = this;
switch (_that) {
case _Medicine() when $default != null:
return $default(_that);case _:
  return orElse();

}
}
/// A `switch`-like method, using callbacks.
///
/// Callbacks receives the raw object, upcasted.
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case final Subclass2 value:
///     return ...;
/// }
/// ```

@optionalTypeArgs TResult map<TResult extends Object?>(TResult Function( _Medicine value)  $default,){
final _that = this;
switch (_that) {
case _Medicine():
return $default(_that);case _:
  throw StateError('Unexpected subclass');

}
}
/// A variant of `map` that fallback to returning `null`.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case _:
///     return null;
/// }
/// ```

@optionalTypeArgs TResult? mapOrNull<TResult extends Object?>(TResult? Function( _Medicine value)?  $default,){
final _that = this;
switch (_that) {
case _Medicine() when $default != null:
return $default(_that);case _:
  return null;

}
}
/// A variant of `when` that fallback to an `orElse` callback.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case _:
///     return orElse();
/// }
/// ```

@optionalTypeArgs TResult maybeWhen<TResult extends Object?>(TResult Function( String id,  String genericName,  String? brandName,  int? strengthValue,  String? strengthUnit,  String formulation,  int? packSize,  String? packUnit,  bool prescriptionRequired)?  $default,{required TResult orElse(),}) {final _that = this;
switch (_that) {
case _Medicine() when $default != null:
return $default(_that.id,_that.genericName,_that.brandName,_that.strengthValue,_that.strengthUnit,_that.formulation,_that.packSize,_that.packUnit,_that.prescriptionRequired);case _:
  return orElse();

}
}
/// A `switch`-like method, using callbacks.
///
/// As opposed to `map`, this offers destructuring.
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case Subclass2(:final field2):
///     return ...;
/// }
/// ```

@optionalTypeArgs TResult when<TResult extends Object?>(TResult Function( String id,  String genericName,  String? brandName,  int? strengthValue,  String? strengthUnit,  String formulation,  int? packSize,  String? packUnit,  bool prescriptionRequired)  $default,) {final _that = this;
switch (_that) {
case _Medicine():
return $default(_that.id,_that.genericName,_that.brandName,_that.strengthValue,_that.strengthUnit,_that.formulation,_that.packSize,_that.packUnit,_that.prescriptionRequired);case _:
  throw StateError('Unexpected subclass');

}
}
/// A variant of `when` that fallback to returning `null`
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case _:
///     return null;
/// }
/// ```

@optionalTypeArgs TResult? whenOrNull<TResult extends Object?>(TResult? Function( String id,  String genericName,  String? brandName,  int? strengthValue,  String? strengthUnit,  String formulation,  int? packSize,  String? packUnit,  bool prescriptionRequired)?  $default,) {final _that = this;
switch (_that) {
case _Medicine() when $default != null:
return $default(_that.id,_that.genericName,_that.brandName,_that.strengthValue,_that.strengthUnit,_that.formulation,_that.packSize,_that.packUnit,_that.prescriptionRequired);case _:
  return null;

}
}

}

/// @nodoc
@JsonSerializable()

class _Medicine implements Medicine {
  const _Medicine({required this.id, required this.genericName, this.brandName, this.strengthValue, this.strengthUnit, required this.formulation, this.packSize, this.packUnit, required this.prescriptionRequired});
  factory _Medicine.fromJson(Map<String, dynamic> json) => _$MedicineFromJson(json);

@override final  String id;
@override final  String genericName;
@override final  String? brandName;
@override final  int? strengthValue;
@override final  String? strengthUnit;
@override final  String formulation;
@override final  int? packSize;
@override final  String? packUnit;
@override final  bool prescriptionRequired;

/// Create a copy of Medicine
/// with the given fields replaced by the non-null parameter values.
@override @JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
_$MedicineCopyWith<_Medicine> get copyWith => __$MedicineCopyWithImpl<_Medicine>(this, _$identity);

@override
Map<String, dynamic> toJson() {
  return _$MedicineToJson(this, );
}

@override
bool operator ==(Object other) {
    return identical(this, other) || (other.runtimeType == runtimeType&&other is _Medicine&&(identical(other.id, id) || other.id == id)&&(identical(other.genericName, genericName) || other.genericName == genericName)&&(identical(other.brandName, brandName) || other.brandName == brandName)&&(identical(other.strengthValue, strengthValue) || other.strengthValue == strengthValue)&&(identical(other.strengthUnit, strengthUnit) || other.strengthUnit == strengthUnit)&&(identical(other.formulation, formulation) || other.formulation == formulation)&&(identical(other.packSize, packSize) || other.packSize == packSize)&&(identical(other.packUnit, packUnit) || other.packUnit == packUnit)&&(identical(other.prescriptionRequired, prescriptionRequired) || other.prescriptionRequired == prescriptionRequired));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
    return Object.hash(runtimeType,id,genericName,brandName,strengthValue,strengthUnit,formulation,packSize,packUnit,prescriptionRequired);
}

@override
String toString() {
    return 'Medicine(id: $id, genericName: $genericName, brandName: $brandName, strengthValue: $strengthValue, strengthUnit: $strengthUnit, formulation: $formulation, packSize: $packSize, packUnit: $packUnit, prescriptionRequired: $prescriptionRequired)';
}


}

/// @nodoc
abstract mixin class _$MedicineCopyWith<$Res> implements $MedicineCopyWith<$Res> {
  factory _$MedicineCopyWith(_Medicine value, $Res Function(_Medicine) _then) = __$MedicineCopyWithImpl;
@override @useResult
$Res call({
 String id, String genericName, String? brandName, int? strengthValue, String? strengthUnit, String formulation, int? packSize, String? packUnit, bool prescriptionRequired
});




}
/// @nodoc
class __$MedicineCopyWithImpl<$Res>
    implements _$MedicineCopyWith<$Res> {
  __$MedicineCopyWithImpl(this._self, this._then);

  final _Medicine _self;
  final $Res Function(_Medicine) _then;

/// Create a copy of Medicine
/// with the given fields replaced by the non-null parameter values.
@override @pragma('vm:prefer-inline') $Res call({Object? id = null,Object? genericName = null,Object? brandName = freezed,Object? strengthValue = freezed,Object? strengthUnit = freezed,Object? formulation = null,Object? packSize = freezed,Object? packUnit = freezed,Object? prescriptionRequired = null,}) {
  return _then(_Medicine(
id: null == id ? _self.id : id // ignore: cast_nullable_to_non_nullable
as String,genericName: null == genericName ? _self.genericName : genericName // ignore: cast_nullable_to_non_nullable
as String,brandName: freezed == brandName ? _self.brandName : brandName // ignore: cast_nullable_to_non_nullable
as String?,strengthValue: freezed == strengthValue ? _self.strengthValue : strengthValue // ignore: cast_nullable_to_non_nullable
as int?,strengthUnit: freezed == strengthUnit ? _self.strengthUnit : strengthUnit // ignore: cast_nullable_to_non_nullable
as String?,formulation: null == formulation ? _self.formulation : formulation // ignore: cast_nullable_to_non_nullable
as String,packSize: freezed == packSize ? _self.packSize : packSize // ignore: cast_nullable_to_non_nullable
as int?,packUnit: freezed == packUnit ? _self.packUnit : packUnit // ignore: cast_nullable_to_non_nullable
as String?,prescriptionRequired: null == prescriptionRequired ? _self.prescriptionRequired : prescriptionRequired // ignore: cast_nullable_to_non_nullable
as bool,
  ));
}


}


/// @nodoc
mixin _$Pharmacy {

 String get id; String get legalName; String get displayName; String get verificationStatus; String get addressLine; String get city; String get region; double get latitude; double get longitude; String get phone; Map<String, dynamic> get fulfillmentOptions; Map<String, dynamic> get openingHours;
/// Create a copy of Pharmacy
/// with the given fields replaced by the non-null parameter values.
@JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
$PharmacyCopyWith<Pharmacy> get copyWith => _$PharmacyCopyWithImpl<Pharmacy>(this as Pharmacy, _$identity);

  /// Serializes this Pharmacy to a JSON map.
  Map<String, dynamic> toJson();


@override
bool operator ==(Object other) {
  final _this = this as Pharmacy;
  return identical(this, other) || (other.runtimeType == runtimeType&&other is Pharmacy&&(identical(other.id, _this.id) || other.id == _this.id)&&(identical(other.legalName, _this.legalName) || other.legalName == _this.legalName)&&(identical(other.displayName, _this.displayName) || other.displayName == _this.displayName)&&(identical(other.verificationStatus, _this.verificationStatus) || other.verificationStatus == _this.verificationStatus)&&(identical(other.addressLine, _this.addressLine) || other.addressLine == _this.addressLine)&&(identical(other.city, _this.city) || other.city == _this.city)&&(identical(other.region, _this.region) || other.region == _this.region)&&(identical(other.latitude, _this.latitude) || other.latitude == _this.latitude)&&(identical(other.longitude, _this.longitude) || other.longitude == _this.longitude)&&(identical(other.phone, _this.phone) || other.phone == _this.phone)&&const DeepCollectionEquality().equals(other.fulfillmentOptions, _this.fulfillmentOptions)&&const DeepCollectionEquality().equals(other.openingHours, _this.openingHours));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
  final _this = this as Pharmacy;
  return Object.hash(runtimeType,_this.id,_this.legalName,_this.displayName,_this.verificationStatus,_this.addressLine,_this.city,_this.region,_this.latitude,_this.longitude,_this.phone,const DeepCollectionEquality().hash(_this.fulfillmentOptions),const DeepCollectionEquality().hash(_this.openingHours));
}

@override
String toString() {
  final _this = this as Pharmacy;
  return 'Pharmacy(id: ${_this.id}, legalName: ${_this.legalName}, displayName: ${_this.displayName}, verificationStatus: ${_this.verificationStatus}, addressLine: ${_this.addressLine}, city: ${_this.city}, region: ${_this.region}, latitude: ${_this.latitude}, longitude: ${_this.longitude}, phone: ${_this.phone}, fulfillmentOptions: ${_this.fulfillmentOptions}, openingHours: ${_this.openingHours})';
}


}

/// @nodoc
abstract mixin class $PharmacyCopyWith<$Res>  {
  factory $PharmacyCopyWith(Pharmacy value, $Res Function(Pharmacy) _then) = _$PharmacyCopyWithImpl;
@useResult
$Res call({
 String id, String legalName, String displayName, String verificationStatus, String addressLine, String city, String region, double latitude, double longitude, String phone, Map<String, dynamic> fulfillmentOptions, Map<String, dynamic> openingHours
});




}
/// @nodoc
class _$PharmacyCopyWithImpl<$Res>
    implements $PharmacyCopyWith<$Res> {
  _$PharmacyCopyWithImpl(this._self, this._then);

  final Pharmacy _self;
  final $Res Function(Pharmacy) _then;

/// Create a copy of Pharmacy
/// with the given fields replaced by the non-null parameter values.
@pragma('vm:prefer-inline') @override $Res call({Object? id = null,Object? legalName = null,Object? displayName = null,Object? verificationStatus = null,Object? addressLine = null,Object? city = null,Object? region = null,Object? latitude = null,Object? longitude = null,Object? phone = null,Object? fulfillmentOptions = null,Object? openingHours = null,}) {
  return _then(Pharmacy(
id: null == id ? _self.id : id // ignore: cast_nullable_to_non_nullable
as String,legalName: null == legalName ? _self.legalName : legalName // ignore: cast_nullable_to_non_nullable
as String,displayName: null == displayName ? _self.displayName : displayName // ignore: cast_nullable_to_non_nullable
as String,verificationStatus: null == verificationStatus ? _self.verificationStatus : verificationStatus // ignore: cast_nullable_to_non_nullable
as String,addressLine: null == addressLine ? _self.addressLine : addressLine // ignore: cast_nullable_to_non_nullable
as String,city: null == city ? _self.city : city // ignore: cast_nullable_to_non_nullable
as String,region: null == region ? _self.region : region // ignore: cast_nullable_to_non_nullable
as String,latitude: null == latitude ? _self.latitude : latitude // ignore: cast_nullable_to_non_nullable
as double,longitude: null == longitude ? _self.longitude : longitude // ignore: cast_nullable_to_non_nullable
as double,phone: null == phone ? _self.phone : phone // ignore: cast_nullable_to_non_nullable
as String,fulfillmentOptions: null == fulfillmentOptions ? _self.fulfillmentOptions : fulfillmentOptions // ignore: cast_nullable_to_non_nullable
as Map<String, dynamic>,openingHours: null == openingHours ? _self.openingHours : openingHours // ignore: cast_nullable_to_non_nullable
as Map<String, dynamic>,
  ));
}

}


/// Adds pattern-matching-related methods to [Pharmacy].
extension PharmacyPatterns on Pharmacy {
/// A variant of `map` that fallback to returning `orElse`.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case _:
///     return orElse();
/// }
/// ```

@optionalTypeArgs TResult maybeMap<TResult extends Object?>(TResult Function( _Pharmacy value)?  $default,{required TResult orElse(),}){
final _that = this;
switch (_that) {
case _Pharmacy() when $default != null:
return $default(_that);case _:
  return orElse();

}
}
/// A `switch`-like method, using callbacks.
///
/// Callbacks receives the raw object, upcasted.
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case final Subclass2 value:
///     return ...;
/// }
/// ```

@optionalTypeArgs TResult map<TResult extends Object?>(TResult Function( _Pharmacy value)  $default,){
final _that = this;
switch (_that) {
case _Pharmacy():
return $default(_that);case _:
  throw StateError('Unexpected subclass');

}
}
/// A variant of `map` that fallback to returning `null`.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case _:
///     return null;
/// }
/// ```

@optionalTypeArgs TResult? mapOrNull<TResult extends Object?>(TResult? Function( _Pharmacy value)?  $default,){
final _that = this;
switch (_that) {
case _Pharmacy() when $default != null:
return $default(_that);case _:
  return null;

}
}
/// A variant of `when` that fallback to an `orElse` callback.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case _:
///     return orElse();
/// }
/// ```

@optionalTypeArgs TResult maybeWhen<TResult extends Object?>(TResult Function( String id,  String legalName,  String displayName,  String verificationStatus,  String addressLine,  String city,  String region,  double latitude,  double longitude,  String phone,  Map<String, dynamic> fulfillmentOptions,  Map<String, dynamic> openingHours)?  $default,{required TResult orElse(),}) {final _that = this;
switch (_that) {
case _Pharmacy() when $default != null:
return $default(_that.id,_that.legalName,_that.displayName,_that.verificationStatus,_that.addressLine,_that.city,_that.region,_that.latitude,_that.longitude,_that.phone,_that.fulfillmentOptions,_that.openingHours);case _:
  return orElse();

}
}
/// A `switch`-like method, using callbacks.
///
/// As opposed to `map`, this offers destructuring.
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case Subclass2(:final field2):
///     return ...;
/// }
/// ```

@optionalTypeArgs TResult when<TResult extends Object?>(TResult Function( String id,  String legalName,  String displayName,  String verificationStatus,  String addressLine,  String city,  String region,  double latitude,  double longitude,  String phone,  Map<String, dynamic> fulfillmentOptions,  Map<String, dynamic> openingHours)  $default,) {final _that = this;
switch (_that) {
case _Pharmacy():
return $default(_that.id,_that.legalName,_that.displayName,_that.verificationStatus,_that.addressLine,_that.city,_that.region,_that.latitude,_that.longitude,_that.phone,_that.fulfillmentOptions,_that.openingHours);case _:
  throw StateError('Unexpected subclass');

}
}
/// A variant of `when` that fallback to returning `null`
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case _:
///     return null;
/// }
/// ```

@optionalTypeArgs TResult? whenOrNull<TResult extends Object?>(TResult? Function( String id,  String legalName,  String displayName,  String verificationStatus,  String addressLine,  String city,  String region,  double latitude,  double longitude,  String phone,  Map<String, dynamic> fulfillmentOptions,  Map<String, dynamic> openingHours)?  $default,) {final _that = this;
switch (_that) {
case _Pharmacy() when $default != null:
return $default(_that.id,_that.legalName,_that.displayName,_that.verificationStatus,_that.addressLine,_that.city,_that.region,_that.latitude,_that.longitude,_that.phone,_that.fulfillmentOptions,_that.openingHours);case _:
  return null;

}
}

}

/// @nodoc
@JsonSerializable()

class _Pharmacy implements Pharmacy {
  const _Pharmacy({required this.id, required this.legalName, required this.displayName, required this.verificationStatus, required this.addressLine, required this.city, required this.region, required this.latitude, required this.longitude, required this.phone, required  Map<String, dynamic> fulfillmentOptions, required  Map<String, dynamic> openingHours}): _fulfillmentOptions = fulfillmentOptions,_openingHours = openingHours;
  factory _Pharmacy.fromJson(Map<String, dynamic> json) => _$PharmacyFromJson(json);

@override final  String id;
@override final  String legalName;
@override final  String displayName;
@override final  String verificationStatus;
@override final  String addressLine;
@override final  String city;
@override final  String region;
@override final  double latitude;
@override final  double longitude;
@override final  String phone;
 final  Map<String, dynamic> _fulfillmentOptions;
@override Map<String, dynamic> get fulfillmentOptions {
  if (_fulfillmentOptions is EqualUnmodifiableMapView) return _fulfillmentOptions;
  // ignore: implicit_dynamic_type
  return EqualUnmodifiableMapView(_fulfillmentOptions);
}

 final  Map<String, dynamic> _openingHours;
@override Map<String, dynamic> get openingHours {
  if (_openingHours is EqualUnmodifiableMapView) return _openingHours;
  // ignore: implicit_dynamic_type
  return EqualUnmodifiableMapView(_openingHours);
}


/// Create a copy of Pharmacy
/// with the given fields replaced by the non-null parameter values.
@override @JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
_$PharmacyCopyWith<_Pharmacy> get copyWith => __$PharmacyCopyWithImpl<_Pharmacy>(this, _$identity);

@override
Map<String, dynamic> toJson() {
  return _$PharmacyToJson(this, );
}

@override
bool operator ==(Object other) {
    return identical(this, other) || (other.runtimeType == runtimeType&&other is _Pharmacy&&(identical(other.id, id) || other.id == id)&&(identical(other.legalName, legalName) || other.legalName == legalName)&&(identical(other.displayName, displayName) || other.displayName == displayName)&&(identical(other.verificationStatus, verificationStatus) || other.verificationStatus == verificationStatus)&&(identical(other.addressLine, addressLine) || other.addressLine == addressLine)&&(identical(other.city, city) || other.city == city)&&(identical(other.region, region) || other.region == region)&&(identical(other.latitude, latitude) || other.latitude == latitude)&&(identical(other.longitude, longitude) || other.longitude == longitude)&&(identical(other.phone, phone) || other.phone == phone)&&const DeepCollectionEquality().equals(other.fulfillmentOptions, _fulfillmentOptions)&&const DeepCollectionEquality().equals(other.openingHours, _openingHours));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
    return Object.hash(runtimeType,id,legalName,displayName,verificationStatus,addressLine,city,region,latitude,longitude,phone,const DeepCollectionEquality().hash(_fulfillmentOptions),const DeepCollectionEquality().hash(_openingHours));
}

@override
String toString() {
    return 'Pharmacy(id: $id, legalName: $legalName, displayName: $displayName, verificationStatus: $verificationStatus, addressLine: $addressLine, city: $city, region: $region, latitude: $latitude, longitude: $longitude, phone: $phone, fulfillmentOptions: $fulfillmentOptions, openingHours: $openingHours)';
}


}

/// @nodoc
abstract mixin class _$PharmacyCopyWith<$Res> implements $PharmacyCopyWith<$Res> {
  factory _$PharmacyCopyWith(_Pharmacy value, $Res Function(_Pharmacy) _then) = __$PharmacyCopyWithImpl;
@override @useResult
$Res call({
 String id, String legalName, String displayName, String verificationStatus, String addressLine, String city, String region, double latitude, double longitude, String phone, Map<String, dynamic> fulfillmentOptions, Map<String, dynamic> openingHours
});




}
/// @nodoc
class __$PharmacyCopyWithImpl<$Res>
    implements _$PharmacyCopyWith<$Res> {
  __$PharmacyCopyWithImpl(this._self, this._then);

  final _Pharmacy _self;
  final $Res Function(_Pharmacy) _then;

/// Create a copy of Pharmacy
/// with the given fields replaced by the non-null parameter values.
@override @pragma('vm:prefer-inline') $Res call({Object? id = null,Object? legalName = null,Object? displayName = null,Object? verificationStatus = null,Object? addressLine = null,Object? city = null,Object? region = null,Object? latitude = null,Object? longitude = null,Object? phone = null,Object? fulfillmentOptions = null,Object? openingHours = null,}) {
  return _then(_Pharmacy(
id: null == id ? _self.id : id // ignore: cast_nullable_to_non_nullable
as String,legalName: null == legalName ? _self.legalName : legalName // ignore: cast_nullable_to_non_nullable
as String,displayName: null == displayName ? _self.displayName : displayName // ignore: cast_nullable_to_non_nullable
as String,verificationStatus: null == verificationStatus ? _self.verificationStatus : verificationStatus // ignore: cast_nullable_to_non_nullable
as String,addressLine: null == addressLine ? _self.addressLine : addressLine // ignore: cast_nullable_to_non_nullable
as String,city: null == city ? _self.city : city // ignore: cast_nullable_to_non_nullable
as String,region: null == region ? _self.region : region // ignore: cast_nullable_to_non_nullable
as String,latitude: null == latitude ? _self.latitude : latitude // ignore: cast_nullable_to_non_nullable
as double,longitude: null == longitude ? _self.longitude : longitude // ignore: cast_nullable_to_non_nullable
as double,phone: null == phone ? _self.phone : phone // ignore: cast_nullable_to_non_nullable
as String,fulfillmentOptions: null == fulfillmentOptions ? _self._fulfillmentOptions : fulfillmentOptions // ignore: cast_nullable_to_non_nullable
as Map<String, dynamic>,openingHours: null == openingHours ? _self._openingHours : openingHours // ignore: cast_nullable_to_non_nullable
as Map<String, dynamic>,
  ));
}


}


/// @nodoc
mixin _$SearchResultItem {

 Medicine get medicine; Pharmacy get pharmacy; AvailabilityState get availabilityState; String get customerStatus; ConfidenceLevel get confidence; String get freshness; String get lastUpdated; double? get distanceKm; Price get price; Fulfillment get fulfillment;
/// Create a copy of SearchResultItem
/// with the given fields replaced by the non-null parameter values.
@JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
$SearchResultItemCopyWith<SearchResultItem> get copyWith => _$SearchResultItemCopyWithImpl<SearchResultItem>(this as SearchResultItem, _$identity);

  /// Serializes this SearchResultItem to a JSON map.
  Map<String, dynamic> toJson();


@override
bool operator ==(Object other) {
  final _this = this as SearchResultItem;
  return identical(this, other) || (other.runtimeType == runtimeType&&other is SearchResultItem&&(identical(other.medicine, _this.medicine) || other.medicine == _this.medicine)&&(identical(other.pharmacy, _this.pharmacy) || other.pharmacy == _this.pharmacy)&&(identical(other.availabilityState, _this.availabilityState) || other.availabilityState == _this.availabilityState)&&(identical(other.customerStatus, _this.customerStatus) || other.customerStatus == _this.customerStatus)&&(identical(other.confidence, _this.confidence) || other.confidence == _this.confidence)&&(identical(other.freshness, _this.freshness) || other.freshness == _this.freshness)&&(identical(other.lastUpdated, _this.lastUpdated) || other.lastUpdated == _this.lastUpdated)&&(identical(other.distanceKm, _this.distanceKm) || other.distanceKm == _this.distanceKm)&&(identical(other.price, _this.price) || other.price == _this.price)&&(identical(other.fulfillment, _this.fulfillment) || other.fulfillment == _this.fulfillment));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
  final _this = this as SearchResultItem;
  return Object.hash(runtimeType,_this.medicine,_this.pharmacy,_this.availabilityState,_this.customerStatus,_this.confidence,_this.freshness,_this.lastUpdated,_this.distanceKm,_this.price,_this.fulfillment);
}

@override
String toString() {
  final _this = this as SearchResultItem;
  return 'SearchResultItem(medicine: ${_this.medicine}, pharmacy: ${_this.pharmacy}, availabilityState: ${_this.availabilityState}, customerStatus: ${_this.customerStatus}, confidence: ${_this.confidence}, freshness: ${_this.freshness}, lastUpdated: ${_this.lastUpdated}, distanceKm: ${_this.distanceKm}, price: ${_this.price}, fulfillment: ${_this.fulfillment})';
}


}

/// @nodoc
abstract mixin class $SearchResultItemCopyWith<$Res>  {
  factory $SearchResultItemCopyWith(SearchResultItem value, $Res Function(SearchResultItem) _then) = _$SearchResultItemCopyWithImpl;
@useResult
$Res call({
 Medicine medicine, Pharmacy pharmacy, AvailabilityState availabilityState, String customerStatus, ConfidenceLevel confidence, String freshness, String lastUpdated, double? distanceKm, Price price, Fulfillment fulfillment
});


$MedicineCopyWith<$Res> get medicine;$PharmacyCopyWith<$Res> get pharmacy;$AvailabilityStateCopyWith<$Res> get availabilityState;$ConfidenceLevelCopyWith<$Res> get confidence;$PriceCopyWith<$Res> get price;$FulfillmentCopyWith<$Res> get fulfillment;

}
/// @nodoc
class _$SearchResultItemCopyWithImpl<$Res>
    implements $SearchResultItemCopyWith<$Res> {
  _$SearchResultItemCopyWithImpl(this._self, this._then);

  final SearchResultItem _self;
  final $Res Function(SearchResultItem) _then;

/// Create a copy of SearchResultItem
/// with the given fields replaced by the non-null parameter values.
@pragma('vm:prefer-inline') @override $Res call({Object? medicine = null,Object? pharmacy = null,Object? availabilityState = null,Object? customerStatus = null,Object? confidence = null,Object? freshness = null,Object? lastUpdated = null,Object? distanceKm = freezed,Object? price = null,Object? fulfillment = null,}) {
  return _then(SearchResultItem(
medicine: null == medicine ? _self.medicine : medicine // ignore: cast_nullable_to_non_nullable
as Medicine,pharmacy: null == pharmacy ? _self.pharmacy : pharmacy // ignore: cast_nullable_to_non_nullable
as Pharmacy,availabilityState: null == availabilityState ? _self.availabilityState : availabilityState // ignore: cast_nullable_to_non_nullable
as AvailabilityState,customerStatus: null == customerStatus ? _self.customerStatus : customerStatus // ignore: cast_nullable_to_non_nullable
as String,confidence: null == confidence ? _self.confidence : confidence // ignore: cast_nullable_to_non_nullable
as ConfidenceLevel,freshness: null == freshness ? _self.freshness : freshness // ignore: cast_nullable_to_non_nullable
as String,lastUpdated: null == lastUpdated ? _self.lastUpdated : lastUpdated // ignore: cast_nullable_to_non_nullable
as String,distanceKm: freezed == distanceKm ? _self.distanceKm : distanceKm // ignore: cast_nullable_to_non_nullable
as double?,price: null == price ? _self.price : price // ignore: cast_nullable_to_non_nullable
as Price,fulfillment: null == fulfillment ? _self.fulfillment : fulfillment // ignore: cast_nullable_to_non_nullable
as Fulfillment,
  ));
}
/// Create a copy of SearchResultItem
/// with the given fields replaced by the non-null parameter values.
@override
@pragma('vm:prefer-inline')
$MedicineCopyWith<$Res> get medicine {
  
  return $MedicineCopyWith<$Res>(_self.medicine, (value) {
    return _then(_self.copyWith(medicine: value));
  });
}/// Create a copy of SearchResultItem
/// with the given fields replaced by the non-null parameter values.
@override
@pragma('vm:prefer-inline')
$PharmacyCopyWith<$Res> get pharmacy {
  
  return $PharmacyCopyWith<$Res>(_self.pharmacy, (value) {
    return _then(_self.copyWith(pharmacy: value));
  });
}/// Create a copy of SearchResultItem
/// with the given fields replaced by the non-null parameter values.
@override
@pragma('vm:prefer-inline')
$AvailabilityStateCopyWith<$Res> get availabilityState {
  
  return $AvailabilityStateCopyWith<$Res>(_self.availabilityState, (value) {
    return _then(_self.copyWith(availabilityState: value));
  });
}/// Create a copy of SearchResultItem
/// with the given fields replaced by the non-null parameter values.
@override
@pragma('vm:prefer-inline')
$ConfidenceLevelCopyWith<$Res> get confidence {
  
  return $ConfidenceLevelCopyWith<$Res>(_self.confidence, (value) {
    return _then(_self.copyWith(confidence: value));
  });
}/// Create a copy of SearchResultItem
/// with the given fields replaced by the non-null parameter values.
@override
@pragma('vm:prefer-inline')
$PriceCopyWith<$Res> get price {
  
  return $PriceCopyWith<$Res>(_self.price, (value) {
    return _then(_self.copyWith(price: value));
  });
}/// Create a copy of SearchResultItem
/// with the given fields replaced by the non-null parameter values.
@override
@pragma('vm:prefer-inline')
$FulfillmentCopyWith<$Res> get fulfillment {
  
  return $FulfillmentCopyWith<$Res>(_self.fulfillment, (value) {
    return _then(_self.copyWith(fulfillment: value));
  });
}
}


/// Adds pattern-matching-related methods to [SearchResultItem].
extension SearchResultItemPatterns on SearchResultItem {
/// A variant of `map` that fallback to returning `orElse`.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case _:
///     return orElse();
/// }
/// ```

@optionalTypeArgs TResult maybeMap<TResult extends Object?>(TResult Function( _SearchResultItem value)?  $default,{required TResult orElse(),}){
final _that = this;
switch (_that) {
case _SearchResultItem() when $default != null:
return $default(_that);case _:
  return orElse();

}
}
/// A `switch`-like method, using callbacks.
///
/// Callbacks receives the raw object, upcasted.
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case final Subclass2 value:
///     return ...;
/// }
/// ```

@optionalTypeArgs TResult map<TResult extends Object?>(TResult Function( _SearchResultItem value)  $default,){
final _that = this;
switch (_that) {
case _SearchResultItem():
return $default(_that);case _:
  throw StateError('Unexpected subclass');

}
}
/// A variant of `map` that fallback to returning `null`.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case _:
///     return null;
/// }
/// ```

@optionalTypeArgs TResult? mapOrNull<TResult extends Object?>(TResult? Function( _SearchResultItem value)?  $default,){
final _that = this;
switch (_that) {
case _SearchResultItem() when $default != null:
return $default(_that);case _:
  return null;

}
}
/// A variant of `when` that fallback to an `orElse` callback.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case _:
///     return orElse();
/// }
/// ```

@optionalTypeArgs TResult maybeWhen<TResult extends Object?>(TResult Function( Medicine medicine,  Pharmacy pharmacy,  AvailabilityState availabilityState,  String customerStatus,  ConfidenceLevel confidence,  String freshness,  String lastUpdated,  double? distanceKm,  Price price,  Fulfillment fulfillment)?  $default,{required TResult orElse(),}) {final _that = this;
switch (_that) {
case _SearchResultItem() when $default != null:
return $default(_that.medicine,_that.pharmacy,_that.availabilityState,_that.customerStatus,_that.confidence,_that.freshness,_that.lastUpdated,_that.distanceKm,_that.price,_that.fulfillment);case _:
  return orElse();

}
}
/// A `switch`-like method, using callbacks.
///
/// As opposed to `map`, this offers destructuring.
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case Subclass2(:final field2):
///     return ...;
/// }
/// ```

@optionalTypeArgs TResult when<TResult extends Object?>(TResult Function( Medicine medicine,  Pharmacy pharmacy,  AvailabilityState availabilityState,  String customerStatus,  ConfidenceLevel confidence,  String freshness,  String lastUpdated,  double? distanceKm,  Price price,  Fulfillment fulfillment)  $default,) {final _that = this;
switch (_that) {
case _SearchResultItem():
return $default(_that.medicine,_that.pharmacy,_that.availabilityState,_that.customerStatus,_that.confidence,_that.freshness,_that.lastUpdated,_that.distanceKm,_that.price,_that.fulfillment);case _:
  throw StateError('Unexpected subclass');

}
}
/// A variant of `when` that fallback to returning `null`
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case _:
///     return null;
/// }
/// ```

@optionalTypeArgs TResult? whenOrNull<TResult extends Object?>(TResult? Function( Medicine medicine,  Pharmacy pharmacy,  AvailabilityState availabilityState,  String customerStatus,  ConfidenceLevel confidence,  String freshness,  String lastUpdated,  double? distanceKm,  Price price,  Fulfillment fulfillment)?  $default,) {final _that = this;
switch (_that) {
case _SearchResultItem() when $default != null:
return $default(_that.medicine,_that.pharmacy,_that.availabilityState,_that.customerStatus,_that.confidence,_that.freshness,_that.lastUpdated,_that.distanceKm,_that.price,_that.fulfillment);case _:
  return null;

}
}

}

/// @nodoc
@JsonSerializable()

class _SearchResultItem implements SearchResultItem {
  const _SearchResultItem({required this.medicine, required this.pharmacy, required this.availabilityState, required this.customerStatus, required this.confidence, required this.freshness, required this.lastUpdated, required this.distanceKm, required this.price, required this.fulfillment});
  factory _SearchResultItem.fromJson(Map<String, dynamic> json) => _$SearchResultItemFromJson(json);

@override final  Medicine medicine;
@override final  Pharmacy pharmacy;
@override final  AvailabilityState availabilityState;
@override final  String customerStatus;
@override final  ConfidenceLevel confidence;
@override final  String freshness;
@override final  String lastUpdated;
@override final  double? distanceKm;
@override final  Price price;
@override final  Fulfillment fulfillment;

/// Create a copy of SearchResultItem
/// with the given fields replaced by the non-null parameter values.
@override @JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
_$SearchResultItemCopyWith<_SearchResultItem> get copyWith => __$SearchResultItemCopyWithImpl<_SearchResultItem>(this, _$identity);

@override
Map<String, dynamic> toJson() {
  return _$SearchResultItemToJson(this, );
}

@override
bool operator ==(Object other) {
    return identical(this, other) || (other.runtimeType == runtimeType&&other is _SearchResultItem&&(identical(other.medicine, medicine) || other.medicine == medicine)&&(identical(other.pharmacy, pharmacy) || other.pharmacy == pharmacy)&&(identical(other.availabilityState, availabilityState) || other.availabilityState == availabilityState)&&(identical(other.customerStatus, customerStatus) || other.customerStatus == customerStatus)&&(identical(other.confidence, confidence) || other.confidence == confidence)&&(identical(other.freshness, freshness) || other.freshness == freshness)&&(identical(other.lastUpdated, lastUpdated) || other.lastUpdated == lastUpdated)&&(identical(other.distanceKm, distanceKm) || other.distanceKm == distanceKm)&&(identical(other.price, price) || other.price == price)&&(identical(other.fulfillment, fulfillment) || other.fulfillment == fulfillment));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
    return Object.hash(runtimeType,medicine,pharmacy,availabilityState,customerStatus,confidence,freshness,lastUpdated,distanceKm,price,fulfillment);
}

@override
String toString() {
    return 'SearchResultItem(medicine: $medicine, pharmacy: $pharmacy, availabilityState: $availabilityState, customerStatus: $customerStatus, confidence: $confidence, freshness: $freshness, lastUpdated: $lastUpdated, distanceKm: $distanceKm, price: $price, fulfillment: $fulfillment)';
}


}

/// @nodoc
abstract mixin class _$SearchResultItemCopyWith<$Res> implements $SearchResultItemCopyWith<$Res> {
  factory _$SearchResultItemCopyWith(_SearchResultItem value, $Res Function(_SearchResultItem) _then) = __$SearchResultItemCopyWithImpl;
@override @useResult
$Res call({
 Medicine medicine, Pharmacy pharmacy, AvailabilityState availabilityState, String customerStatus, ConfidenceLevel confidence, String freshness, String lastUpdated, double? distanceKm, Price price, Fulfillment fulfillment
});


@override $MedicineCopyWith<$Res> get medicine;@override $PharmacyCopyWith<$Res> get pharmacy;@override $AvailabilityStateCopyWith<$Res> get availabilityState;@override $ConfidenceLevelCopyWith<$Res> get confidence;@override $PriceCopyWith<$Res> get price;@override $FulfillmentCopyWith<$Res> get fulfillment;

}
/// @nodoc
class __$SearchResultItemCopyWithImpl<$Res>
    implements _$SearchResultItemCopyWith<$Res> {
  __$SearchResultItemCopyWithImpl(this._self, this._then);

  final _SearchResultItem _self;
  final $Res Function(_SearchResultItem) _then;

/// Create a copy of SearchResultItem
/// with the given fields replaced by the non-null parameter values.
@override @pragma('vm:prefer-inline') $Res call({Object? medicine = null,Object? pharmacy = null,Object? availabilityState = null,Object? customerStatus = null,Object? confidence = null,Object? freshness = null,Object? lastUpdated = null,Object? distanceKm = freezed,Object? price = null,Object? fulfillment = null,}) {
  return _then(_SearchResultItem(
medicine: null == medicine ? _self.medicine : medicine // ignore: cast_nullable_to_non_nullable
as Medicine,pharmacy: null == pharmacy ? _self.pharmacy : pharmacy // ignore: cast_nullable_to_non_nullable
as Pharmacy,availabilityState: null == availabilityState ? _self.availabilityState : availabilityState // ignore: cast_nullable_to_non_nullable
as AvailabilityState,customerStatus: null == customerStatus ? _self.customerStatus : customerStatus // ignore: cast_nullable_to_non_nullable
as String,confidence: null == confidence ? _self.confidence : confidence // ignore: cast_nullable_to_non_nullable
as ConfidenceLevel,freshness: null == freshness ? _self.freshness : freshness // ignore: cast_nullable_to_non_nullable
as String,lastUpdated: null == lastUpdated ? _self.lastUpdated : lastUpdated // ignore: cast_nullable_to_non_nullable
as String,distanceKm: freezed == distanceKm ? _self.distanceKm : distanceKm // ignore: cast_nullable_to_non_nullable
as double?,price: null == price ? _self.price : price // ignore: cast_nullable_to_non_nullable
as Price,fulfillment: null == fulfillment ? _self.fulfillment : fulfillment // ignore: cast_nullable_to_non_nullable
as Fulfillment,
  ));
}

/// Create a copy of SearchResultItem
/// with the given fields replaced by the non-null parameter values.
@override
@pragma('vm:prefer-inline')
$MedicineCopyWith<$Res> get medicine {
  
  return $MedicineCopyWith<$Res>(_self.medicine, (value) {
    return _then(_self.copyWith(medicine: value));
  });
}/// Create a copy of SearchResultItem
/// with the given fields replaced by the non-null parameter values.
@override
@pragma('vm:prefer-inline')
$PharmacyCopyWith<$Res> get pharmacy {
  
  return $PharmacyCopyWith<$Res>(_self.pharmacy, (value) {
    return _then(_self.copyWith(pharmacy: value));
  });
}/// Create a copy of SearchResultItem
/// with the given fields replaced by the non-null parameter values.
@override
@pragma('vm:prefer-inline')
$AvailabilityStateCopyWith<$Res> get availabilityState {
  
  return $AvailabilityStateCopyWith<$Res>(_self.availabilityState, (value) {
    return _then(_self.copyWith(availabilityState: value));
  });
}/// Create a copy of SearchResultItem
/// with the given fields replaced by the non-null parameter values.
@override
@pragma('vm:prefer-inline')
$ConfidenceLevelCopyWith<$Res> get confidence {
  
  return $ConfidenceLevelCopyWith<$Res>(_self.confidence, (value) {
    return _then(_self.copyWith(confidence: value));
  });
}/// Create a copy of SearchResultItem
/// with the given fields replaced by the non-null parameter values.
@override
@pragma('vm:prefer-inline')
$PriceCopyWith<$Res> get price {
  
  return $PriceCopyWith<$Res>(_self.price, (value) {
    return _then(_self.copyWith(price: value));
  });
}/// Create a copy of SearchResultItem
/// with the given fields replaced by the non-null parameter values.
@override
@pragma('vm:prefer-inline')
$FulfillmentCopyWith<$Res> get fulfillment {
  
  return $FulfillmentCopyWith<$Res>(_self.fulfillment, (value) {
    return _then(_self.copyWith(fulfillment: value));
  });
}
}

AvailabilityState _$AvailabilityStateFromJson(
  Map<String, dynamic> json
) {
        switch (json['runtimeType']) {
                  case 'verified':
          return Verified.fromJson(
            json
          );
                case 'likely':
          return Likely.fromJson(
            json
          );
                case 'uncertain':
          return Uncertain.fromJson(
            json
          );
                case 'unavailable':
          return Unavailable.fromJson(
            json
          );
        
          default:
            throw CheckedFromJsonException(
  json,
  'runtimeType',
  'AvailabilityState',
  'Invalid union type "${json['runtimeType']}"!'
);
        }
      
}

/// @nodoc
mixin _$AvailabilityState {



  /// Serializes this AvailabilityState to a JSON map.
  Map<String, dynamic> toJson();


@override
bool operator ==(Object other) {
    return identical(this, other) || (other.runtimeType == runtimeType&&other is AvailabilityState);
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode => runtimeType.hashCode;

@override
String toString() {
    return 'AvailabilityState()';
}


}

/// @nodoc
class $AvailabilityStateCopyWith<$Res>  {
$AvailabilityStateCopyWith(AvailabilityState _, $Res Function(AvailabilityState) __);
}


/// Adds pattern-matching-related methods to [AvailabilityState].
extension AvailabilityStatePatterns on AvailabilityState {
/// A variant of `map` that fallback to returning `orElse`.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case _:
///     return orElse();
/// }
/// ```

@optionalTypeArgs TResult maybeMap<TResult extends Object?>({TResult Function( Verified value)?  verified,TResult Function( Likely value)?  likely,TResult Function( Uncertain value)?  uncertain,TResult Function( Unavailable value)?  unavailable,required TResult orElse(),}){
final _that = this;
switch (_that) {
case Verified() when verified != null:
return verified(_that);case Likely() when likely != null:
return likely(_that);case Uncertain() when uncertain != null:
return uncertain(_that);case Unavailable() when unavailable != null:
return unavailable(_that);case _:
  return orElse();

}
}
/// A `switch`-like method, using callbacks.
///
/// Callbacks receives the raw object, upcasted.
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case final Subclass2 value:
///     return ...;
/// }
/// ```

@optionalTypeArgs TResult map<TResult extends Object?>({required TResult Function( Verified value)  verified,required TResult Function( Likely value)  likely,required TResult Function( Uncertain value)  uncertain,required TResult Function( Unavailable value)  unavailable,}){
final _that = this;
switch (_that) {
case Verified():
return verified(_that);case Likely():
return likely(_that);case Uncertain():
return uncertain(_that);case Unavailable():
return unavailable(_that);case _:
  throw StateError('Unexpected subclass');

}
}
/// A variant of `map` that fallback to returning `null`.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case _:
///     return null;
/// }
/// ```

@optionalTypeArgs TResult? mapOrNull<TResult extends Object?>({TResult? Function( Verified value)?  verified,TResult? Function( Likely value)?  likely,TResult? Function( Uncertain value)?  uncertain,TResult? Function( Unavailable value)?  unavailable,}){
final _that = this;
switch (_that) {
case Verified() when verified != null:
return verified(_that);case Likely() when likely != null:
return likely(_that);case Uncertain() when uncertain != null:
return uncertain(_that);case Unavailable() when unavailable != null:
return unavailable(_that);case _:
  return null;

}
}
/// A variant of `when` that fallback to an `orElse` callback.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case _:
///     return orElse();
/// }
/// ```

@optionalTypeArgs TResult maybeWhen<TResult extends Object?>({TResult Function()?  verified,TResult Function()?  likely,TResult Function()?  uncertain,TResult Function()?  unavailable,required TResult orElse(),}) {final _that = this;
switch (_that) {
case Verified() when verified != null:
return verified();case Likely() when likely != null:
return likely();case Uncertain() when uncertain != null:
return uncertain();case Unavailable() when unavailable != null:
return unavailable();case _:
  return orElse();

}
}
/// A `switch`-like method, using callbacks.
///
/// As opposed to `map`, this offers destructuring.
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case Subclass2(:final field2):
///     return ...;
/// }
/// ```

@optionalTypeArgs TResult when<TResult extends Object?>({required TResult Function()  verified,required TResult Function()  likely,required TResult Function()  uncertain,required TResult Function()  unavailable,}) {final _that = this;
switch (_that) {
case Verified():
return verified();case Likely():
return likely();case Uncertain():
return uncertain();case Unavailable():
return unavailable();case _:
  throw StateError('Unexpected subclass');

}
}
/// A variant of `when` that fallback to returning `null`
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case _:
///     return null;
/// }
/// ```

@optionalTypeArgs TResult? whenOrNull<TResult extends Object?>({TResult? Function()?  verified,TResult? Function()?  likely,TResult? Function()?  uncertain,TResult? Function()?  unavailable,}) {final _that = this;
switch (_that) {
case Verified() when verified != null:
return verified();case Likely() when likely != null:
return likely();case Uncertain() when uncertain != null:
return uncertain();case Unavailable() when unavailable != null:
return unavailable();case _:
  return null;

}
}

}

/// @nodoc
@JsonSerializable()

class Verified implements AvailabilityState {
  const Verified({ String? $type}): $type = $type ?? 'verified';
  factory Verified.fromJson(Map<String, dynamic> json) => _$VerifiedFromJson(json);



@JsonKey(name: 'runtimeType')
final String $type;



@override
Map<String, dynamic> toJson() {
  return _$VerifiedToJson(this, );
}

@override
bool operator ==(Object other) {
    return identical(this, other) || (other.runtimeType == runtimeType&&other is Verified);
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode => runtimeType.hashCode;

@override
String toString() {
    return 'AvailabilityState.verified()';
}


}




/// @nodoc
@JsonSerializable()

class Likely implements AvailabilityState {
  const Likely({ String? $type}): $type = $type ?? 'likely';
  factory Likely.fromJson(Map<String, dynamic> json) => _$LikelyFromJson(json);



@JsonKey(name: 'runtimeType')
final String $type;



@override
Map<String, dynamic> toJson() {
  return _$LikelyToJson(this, );
}

@override
bool operator ==(Object other) {
    return identical(this, other) || (other.runtimeType == runtimeType&&other is Likely);
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode => runtimeType.hashCode;

@override
String toString() {
    return 'AvailabilityState.likely()';
}


}




/// @nodoc
@JsonSerializable()

class Uncertain implements AvailabilityState {
  const Uncertain({ String? $type}): $type = $type ?? 'uncertain';
  factory Uncertain.fromJson(Map<String, dynamic> json) => _$UncertainFromJson(json);



@JsonKey(name: 'runtimeType')
final String $type;



@override
Map<String, dynamic> toJson() {
  return _$UncertainToJson(this, );
}

@override
bool operator ==(Object other) {
    return identical(this, other) || (other.runtimeType == runtimeType&&other is Uncertain);
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode => runtimeType.hashCode;

@override
String toString() {
    return 'AvailabilityState.uncertain()';
}


}




/// @nodoc
@JsonSerializable()

class Unavailable implements AvailabilityState {
  const Unavailable({ String? $type}): $type = $type ?? 'unavailable';
  factory Unavailable.fromJson(Map<String, dynamic> json) => _$UnavailableFromJson(json);



@JsonKey(name: 'runtimeType')
final String $type;



@override
Map<String, dynamic> toJson() {
  return _$UnavailableToJson(this, );
}

@override
bool operator ==(Object other) {
    return identical(this, other) || (other.runtimeType == runtimeType&&other is Unavailable);
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode => runtimeType.hashCode;

@override
String toString() {
    return 'AvailabilityState.unavailable()';
}


}




ConfidenceLevel _$ConfidenceLevelFromJson(
  Map<String, dynamic> json
) {
        switch (json['runtimeType']) {
                  case 'high':
          return High.fromJson(
            json
          );
                case 'medium':
          return Medium.fromJson(
            json
          );
                case 'low':
          return Low.fromJson(
            json
          );
                case 'none':
          return None.fromJson(
            json
          );
        
          default:
            throw CheckedFromJsonException(
  json,
  'runtimeType',
  'ConfidenceLevel',
  'Invalid union type "${json['runtimeType']}"!'
);
        }
      
}

/// @nodoc
mixin _$ConfidenceLevel {



  /// Serializes this ConfidenceLevel to a JSON map.
  Map<String, dynamic> toJson();


@override
bool operator ==(Object other) {
    return identical(this, other) || (other.runtimeType == runtimeType&&other is ConfidenceLevel);
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode => runtimeType.hashCode;

@override
String toString() {
    return 'ConfidenceLevel()';
}


}

/// @nodoc
class $ConfidenceLevelCopyWith<$Res>  {
$ConfidenceLevelCopyWith(ConfidenceLevel _, $Res Function(ConfidenceLevel) __);
}


/// Adds pattern-matching-related methods to [ConfidenceLevel].
extension ConfidenceLevelPatterns on ConfidenceLevel {
/// A variant of `map` that fallback to returning `orElse`.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case _:
///     return orElse();
/// }
/// ```

@optionalTypeArgs TResult maybeMap<TResult extends Object?>({TResult Function( High value)?  high,TResult Function( Medium value)?  medium,TResult Function( Low value)?  low,TResult Function( None value)?  none,required TResult orElse(),}){
final _that = this;
switch (_that) {
case High() when high != null:
return high(_that);case Medium() when medium != null:
return medium(_that);case Low() when low != null:
return low(_that);case None() when none != null:
return none(_that);case _:
  return orElse();

}
}
/// A `switch`-like method, using callbacks.
///
/// Callbacks receives the raw object, upcasted.
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case final Subclass2 value:
///     return ...;
/// }
/// ```

@optionalTypeArgs TResult map<TResult extends Object?>({required TResult Function( High value)  high,required TResult Function( Medium value)  medium,required TResult Function( Low value)  low,required TResult Function( None value)  none,}){
final _that = this;
switch (_that) {
case High():
return high(_that);case Medium():
return medium(_that);case Low():
return low(_that);case None():
return none(_that);case _:
  throw StateError('Unexpected subclass');

}
}
/// A variant of `map` that fallback to returning `null`.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case _:
///     return null;
/// }
/// ```

@optionalTypeArgs TResult? mapOrNull<TResult extends Object?>({TResult? Function( High value)?  high,TResult? Function( Medium value)?  medium,TResult? Function( Low value)?  low,TResult? Function( None value)?  none,}){
final _that = this;
switch (_that) {
case High() when high != null:
return high(_that);case Medium() when medium != null:
return medium(_that);case Low() when low != null:
return low(_that);case None() when none != null:
return none(_that);case _:
  return null;

}
}
/// A variant of `when` that fallback to an `orElse` callback.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case _:
///     return orElse();
/// }
/// ```

@optionalTypeArgs TResult maybeWhen<TResult extends Object?>({TResult Function()?  high,TResult Function()?  medium,TResult Function()?  low,TResult Function()?  none,required TResult orElse(),}) {final _that = this;
switch (_that) {
case High() when high != null:
return high();case Medium() when medium != null:
return medium();case Low() when low != null:
return low();case None() when none != null:
return none();case _:
  return orElse();

}
}
/// A `switch`-like method, using callbacks.
///
/// As opposed to `map`, this offers destructuring.
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case Subclass2(:final field2):
///     return ...;
/// }
/// ```

@optionalTypeArgs TResult when<TResult extends Object?>({required TResult Function()  high,required TResult Function()  medium,required TResult Function()  low,required TResult Function()  none,}) {final _that = this;
switch (_that) {
case High():
return high();case Medium():
return medium();case Low():
return low();case None():
return none();case _:
  throw StateError('Unexpected subclass');

}
}
/// A variant of `when` that fallback to returning `null`
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case _:
///     return null;
/// }
/// ```

@optionalTypeArgs TResult? whenOrNull<TResult extends Object?>({TResult? Function()?  high,TResult? Function()?  medium,TResult? Function()?  low,TResult? Function()?  none,}) {final _that = this;
switch (_that) {
case High() when high != null:
return high();case Medium() when medium != null:
return medium();case Low() when low != null:
return low();case None() when none != null:
return none();case _:
  return null;

}
}

}

/// @nodoc
@JsonSerializable()

class High implements ConfidenceLevel {
  const High({ String? $type}): $type = $type ?? 'high';
  factory High.fromJson(Map<String, dynamic> json) => _$HighFromJson(json);



@JsonKey(name: 'runtimeType')
final String $type;



@override
Map<String, dynamic> toJson() {
  return _$HighToJson(this, );
}

@override
bool operator ==(Object other) {
    return identical(this, other) || (other.runtimeType == runtimeType&&other is High);
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode => runtimeType.hashCode;

@override
String toString() {
    return 'ConfidenceLevel.high()';
}


}




/// @nodoc
@JsonSerializable()

class Medium implements ConfidenceLevel {
  const Medium({ String? $type}): $type = $type ?? 'medium';
  factory Medium.fromJson(Map<String, dynamic> json) => _$MediumFromJson(json);



@JsonKey(name: 'runtimeType')
final String $type;



@override
Map<String, dynamic> toJson() {
  return _$MediumToJson(this, );
}

@override
bool operator ==(Object other) {
    return identical(this, other) || (other.runtimeType == runtimeType&&other is Medium);
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode => runtimeType.hashCode;

@override
String toString() {
    return 'ConfidenceLevel.medium()';
}


}




/// @nodoc
@JsonSerializable()

class Low implements ConfidenceLevel {
  const Low({ String? $type}): $type = $type ?? 'low';
  factory Low.fromJson(Map<String, dynamic> json) => _$LowFromJson(json);



@JsonKey(name: 'runtimeType')
final String $type;



@override
Map<String, dynamic> toJson() {
  return _$LowToJson(this, );
}

@override
bool operator ==(Object other) {
    return identical(this, other) || (other.runtimeType == runtimeType&&other is Low);
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode => runtimeType.hashCode;

@override
String toString() {
    return 'ConfidenceLevel.low()';
}


}




/// @nodoc
@JsonSerializable()

class None implements ConfidenceLevel {
  const None({ String? $type}): $type = $type ?? 'none';
  factory None.fromJson(Map<String, dynamic> json) => _$NoneFromJson(json);



@JsonKey(name: 'runtimeType')
final String $type;



@override
Map<String, dynamic> toJson() {
  return _$NoneToJson(this, );
}

@override
bool operator ==(Object other) {
    return identical(this, other) || (other.runtimeType == runtimeType&&other is None);
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode => runtimeType.hashCode;

@override
String toString() {
    return 'ConfidenceLevel.none()';
}


}





/// @nodoc
mixin _$Price {

 int get unitPriceMinor; String get currency; String get formatted;
/// Create a copy of Price
/// with the given fields replaced by the non-null parameter values.
@JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
$PriceCopyWith<Price> get copyWith => _$PriceCopyWithImpl<Price>(this as Price, _$identity);

  /// Serializes this Price to a JSON map.
  Map<String, dynamic> toJson();


@override
bool operator ==(Object other) {
  final _this = this as Price;
  return identical(this, other) || (other.runtimeType == runtimeType&&other is Price&&(identical(other.unitPriceMinor, _this.unitPriceMinor) || other.unitPriceMinor == _this.unitPriceMinor)&&(identical(other.currency, _this.currency) || other.currency == _this.currency)&&(identical(other.formatted, _this.formatted) || other.formatted == _this.formatted));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
  final _this = this as Price;
  return Object.hash(runtimeType,_this.unitPriceMinor,_this.currency,_this.formatted);
}

@override
String toString() {
  final _this = this as Price;
  return 'Price(unitPriceMinor: ${_this.unitPriceMinor}, currency: ${_this.currency}, formatted: ${_this.formatted})';
}


}

/// @nodoc
abstract mixin class $PriceCopyWith<$Res>  {
  factory $PriceCopyWith(Price value, $Res Function(Price) _then) = _$PriceCopyWithImpl;
@useResult
$Res call({
 int unitPriceMinor, String currency, String formatted
});




}
/// @nodoc
class _$PriceCopyWithImpl<$Res>
    implements $PriceCopyWith<$Res> {
  _$PriceCopyWithImpl(this._self, this._then);

  final Price _self;
  final $Res Function(Price) _then;

/// Create a copy of Price
/// with the given fields replaced by the non-null parameter values.
@pragma('vm:prefer-inline') @override $Res call({Object? unitPriceMinor = null,Object? currency = null,Object? formatted = null,}) {
  return _then(Price(
unitPriceMinor: null == unitPriceMinor ? _self.unitPriceMinor : unitPriceMinor // ignore: cast_nullable_to_non_nullable
as int,currency: null == currency ? _self.currency : currency // ignore: cast_nullable_to_non_nullable
as String,formatted: null == formatted ? _self.formatted : formatted // ignore: cast_nullable_to_non_nullable
as String,
  ));
}

}


/// Adds pattern-matching-related methods to [Price].
extension PricePatterns on Price {
/// A variant of `map` that fallback to returning `orElse`.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case _:
///     return orElse();
/// }
/// ```

@optionalTypeArgs TResult maybeMap<TResult extends Object?>(TResult Function( _Price value)?  $default,{required TResult orElse(),}){
final _that = this;
switch (_that) {
case _Price() when $default != null:
return $default(_that);case _:
  return orElse();

}
}
/// A `switch`-like method, using callbacks.
///
/// Callbacks receives the raw object, upcasted.
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case final Subclass2 value:
///     return ...;
/// }
/// ```

@optionalTypeArgs TResult map<TResult extends Object?>(TResult Function( _Price value)  $default,){
final _that = this;
switch (_that) {
case _Price():
return $default(_that);case _:
  throw StateError('Unexpected subclass');

}
}
/// A variant of `map` that fallback to returning `null`.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case _:
///     return null;
/// }
/// ```

@optionalTypeArgs TResult? mapOrNull<TResult extends Object?>(TResult? Function( _Price value)?  $default,){
final _that = this;
switch (_that) {
case _Price() when $default != null:
return $default(_that);case _:
  return null;

}
}
/// A variant of `when` that fallback to an `orElse` callback.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case _:
///     return orElse();
/// }
/// ```

@optionalTypeArgs TResult maybeWhen<TResult extends Object?>(TResult Function( int unitPriceMinor,  String currency,  String formatted)?  $default,{required TResult orElse(),}) {final _that = this;
switch (_that) {
case _Price() when $default != null:
return $default(_that.unitPriceMinor,_that.currency,_that.formatted);case _:
  return orElse();

}
}
/// A `switch`-like method, using callbacks.
///
/// As opposed to `map`, this offers destructuring.
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case Subclass2(:final field2):
///     return ...;
/// }
/// ```

@optionalTypeArgs TResult when<TResult extends Object?>(TResult Function( int unitPriceMinor,  String currency,  String formatted)  $default,) {final _that = this;
switch (_that) {
case _Price():
return $default(_that.unitPriceMinor,_that.currency,_that.formatted);case _:
  throw StateError('Unexpected subclass');

}
}
/// A variant of `when` that fallback to returning `null`
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case _:
///     return null;
/// }
/// ```

@optionalTypeArgs TResult? whenOrNull<TResult extends Object?>(TResult? Function( int unitPriceMinor,  String currency,  String formatted)?  $default,) {final _that = this;
switch (_that) {
case _Price() when $default != null:
return $default(_that.unitPriceMinor,_that.currency,_that.formatted);case _:
  return null;

}
}

}

/// @nodoc
@JsonSerializable()

class _Price implements Price {
  const _Price({required this.unitPriceMinor, required this.currency, required this.formatted});
  factory _Price.fromJson(Map<String, dynamic> json) => _$PriceFromJson(json);

@override final  int unitPriceMinor;
@override final  String currency;
@override final  String formatted;

/// Create a copy of Price
/// with the given fields replaced by the non-null parameter values.
@override @JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
_$PriceCopyWith<_Price> get copyWith => __$PriceCopyWithImpl<_Price>(this, _$identity);

@override
Map<String, dynamic> toJson() {
  return _$PriceToJson(this, );
}

@override
bool operator ==(Object other) {
    return identical(this, other) || (other.runtimeType == runtimeType&&other is _Price&&(identical(other.unitPriceMinor, unitPriceMinor) || other.unitPriceMinor == unitPriceMinor)&&(identical(other.currency, currency) || other.currency == currency)&&(identical(other.formatted, formatted) || other.formatted == formatted));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
    return Object.hash(runtimeType,unitPriceMinor,currency,formatted);
}

@override
String toString() {
    return 'Price(unitPriceMinor: $unitPriceMinor, currency: $currency, formatted: $formatted)';
}


}

/// @nodoc
abstract mixin class _$PriceCopyWith<$Res> implements $PriceCopyWith<$Res> {
  factory _$PriceCopyWith(_Price value, $Res Function(_Price) _then) = __$PriceCopyWithImpl;
@override @useResult
$Res call({
 int unitPriceMinor, String currency, String formatted
});




}
/// @nodoc
class __$PriceCopyWithImpl<$Res>
    implements _$PriceCopyWith<$Res> {
  __$PriceCopyWithImpl(this._self, this._then);

  final _Price _self;
  final $Res Function(_Price) _then;

/// Create a copy of Price
/// with the given fields replaced by the non-null parameter values.
@override @pragma('vm:prefer-inline') $Res call({Object? unitPriceMinor = null,Object? currency = null,Object? formatted = null,}) {
  return _then(_Price(
unitPriceMinor: null == unitPriceMinor ? _self.unitPriceMinor : unitPriceMinor // ignore: cast_nullable_to_non_nullable
as int,currency: null == currency ? _self.currency : currency // ignore: cast_nullable_to_non_nullable
as String,formatted: null == formatted ? _self.formatted : formatted // ignore: cast_nullable_to_non_nullable
as String,
  ));
}


}


/// @nodoc
mixin _$Fulfillment {

 bool get pickup; bool get delivery;
/// Create a copy of Fulfillment
/// with the given fields replaced by the non-null parameter values.
@JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
$FulfillmentCopyWith<Fulfillment> get copyWith => _$FulfillmentCopyWithImpl<Fulfillment>(this as Fulfillment, _$identity);

  /// Serializes this Fulfillment to a JSON map.
  Map<String, dynamic> toJson();


@override
bool operator ==(Object other) {
  final _this = this as Fulfillment;
  return identical(this, other) || (other.runtimeType == runtimeType&&other is Fulfillment&&(identical(other.pickup, _this.pickup) || other.pickup == _this.pickup)&&(identical(other.delivery, _this.delivery) || other.delivery == _this.delivery));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
  final _this = this as Fulfillment;
  return Object.hash(runtimeType,_this.pickup,_this.delivery);
}

@override
String toString() {
  final _this = this as Fulfillment;
  return 'Fulfillment(pickup: ${_this.pickup}, delivery: ${_this.delivery})';
}


}

/// @nodoc
abstract mixin class $FulfillmentCopyWith<$Res>  {
  factory $FulfillmentCopyWith(Fulfillment value, $Res Function(Fulfillment) _then) = _$FulfillmentCopyWithImpl;
@useResult
$Res call({
 bool pickup, bool delivery
});




}
/// @nodoc
class _$FulfillmentCopyWithImpl<$Res>
    implements $FulfillmentCopyWith<$Res> {
  _$FulfillmentCopyWithImpl(this._self, this._then);

  final Fulfillment _self;
  final $Res Function(Fulfillment) _then;

/// Create a copy of Fulfillment
/// with the given fields replaced by the non-null parameter values.
@pragma('vm:prefer-inline') @override $Res call({Object? pickup = null,Object? delivery = null,}) {
  return _then(Fulfillment(
pickup: null == pickup ? _self.pickup : pickup // ignore: cast_nullable_to_non_nullable
as bool,delivery: null == delivery ? _self.delivery : delivery // ignore: cast_nullable_to_non_nullable
as bool,
  ));
}

}


/// Adds pattern-matching-related methods to [Fulfillment].
extension FulfillmentPatterns on Fulfillment {
/// A variant of `map` that fallback to returning `orElse`.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case _:
///     return orElse();
/// }
/// ```

@optionalTypeArgs TResult maybeMap<TResult extends Object?>(TResult Function( _Fulfillment value)?  $default,{required TResult orElse(),}){
final _that = this;
switch (_that) {
case _Fulfillment() when $default != null:
return $default(_that);case _:
  return orElse();

}
}
/// A `switch`-like method, using callbacks.
///
/// Callbacks receives the raw object, upcasted.
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case final Subclass2 value:
///     return ...;
/// }
/// ```

@optionalTypeArgs TResult map<TResult extends Object?>(TResult Function( _Fulfillment value)  $default,){
final _that = this;
switch (_that) {
case _Fulfillment():
return $default(_that);case _:
  throw StateError('Unexpected subclass');

}
}
/// A variant of `map` that fallback to returning `null`.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case _:
///     return null;
/// }
/// ```

@optionalTypeArgs TResult? mapOrNull<TResult extends Object?>(TResult? Function( _Fulfillment value)?  $default,){
final _that = this;
switch (_that) {
case _Fulfillment() when $default != null:
return $default(_that);case _:
  return null;

}
}
/// A variant of `when` that fallback to an `orElse` callback.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case _:
///     return orElse();
/// }
/// ```

@optionalTypeArgs TResult maybeWhen<TResult extends Object?>(TResult Function( bool pickup,  bool delivery)?  $default,{required TResult orElse(),}) {final _that = this;
switch (_that) {
case _Fulfillment() when $default != null:
return $default(_that.pickup,_that.delivery);case _:
  return orElse();

}
}
/// A `switch`-like method, using callbacks.
///
/// As opposed to `map`, this offers destructuring.
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case Subclass2(:final field2):
///     return ...;
/// }
/// ```

@optionalTypeArgs TResult when<TResult extends Object?>(TResult Function( bool pickup,  bool delivery)  $default,) {final _that = this;
switch (_that) {
case _Fulfillment():
return $default(_that.pickup,_that.delivery);case _:
  throw StateError('Unexpected subclass');

}
}
/// A variant of `when` that fallback to returning `null`
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case _:
///     return null;
/// }
/// ```

@optionalTypeArgs TResult? whenOrNull<TResult extends Object?>(TResult? Function( bool pickup,  bool delivery)?  $default,) {final _that = this;
switch (_that) {
case _Fulfillment() when $default != null:
return $default(_that.pickup,_that.delivery);case _:
  return null;

}
}

}

/// @nodoc
@JsonSerializable()

class _Fulfillment implements Fulfillment {
  const _Fulfillment({required this.pickup, required this.delivery});
  factory _Fulfillment.fromJson(Map<String, dynamic> json) => _$FulfillmentFromJson(json);

@override final  bool pickup;
@override final  bool delivery;

/// Create a copy of Fulfillment
/// with the given fields replaced by the non-null parameter values.
@override @JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
_$FulfillmentCopyWith<_Fulfillment> get copyWith => __$FulfillmentCopyWithImpl<_Fulfillment>(this, _$identity);

@override
Map<String, dynamic> toJson() {
  return _$FulfillmentToJson(this, );
}

@override
bool operator ==(Object other) {
    return identical(this, other) || (other.runtimeType == runtimeType&&other is _Fulfillment&&(identical(other.pickup, pickup) || other.pickup == pickup)&&(identical(other.delivery, delivery) || other.delivery == delivery));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
    return Object.hash(runtimeType,pickup,delivery);
}

@override
String toString() {
    return 'Fulfillment(pickup: $pickup, delivery: $delivery)';
}


}

/// @nodoc
abstract mixin class _$FulfillmentCopyWith<$Res> implements $FulfillmentCopyWith<$Res> {
  factory _$FulfillmentCopyWith(_Fulfillment value, $Res Function(_Fulfillment) _then) = __$FulfillmentCopyWithImpl;
@override @useResult
$Res call({
 bool pickup, bool delivery
});




}
/// @nodoc
class __$FulfillmentCopyWithImpl<$Res>
    implements _$FulfillmentCopyWith<$Res> {
  __$FulfillmentCopyWithImpl(this._self, this._then);

  final _Fulfillment _self;
  final $Res Function(_Fulfillment) _then;

/// Create a copy of Fulfillment
/// with the given fields replaced by the non-null parameter values.
@override @pragma('vm:prefer-inline') $Res call({Object? pickup = null,Object? delivery = null,}) {
  return _then(_Fulfillment(
pickup: null == pickup ? _self.pickup : pickup // ignore: cast_nullable_to_non_nullable
as bool,delivery: null == delivery ? _self.delivery : delivery // ignore: cast_nullable_to_non_nullable
as bool,
  ));
}


}


/// @nodoc
mixin _$SearchResponse {

 List<SearchResultItem> get results; int get total;
/// Create a copy of SearchResponse
/// with the given fields replaced by the non-null parameter values.
@JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
$SearchResponseCopyWith<SearchResponse> get copyWith => _$SearchResponseCopyWithImpl<SearchResponse>(this as SearchResponse, _$identity);

  /// Serializes this SearchResponse to a JSON map.
  Map<String, dynamic> toJson();


@override
bool operator ==(Object other) {
  final _this = this as SearchResponse;
  return identical(this, other) || (other.runtimeType == runtimeType&&other is SearchResponse&&const DeepCollectionEquality().equals(other.results, _this.results)&&(identical(other.total, _this.total) || other.total == _this.total));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
  final _this = this as SearchResponse;
  return Object.hash(runtimeType,const DeepCollectionEquality().hash(_this.results),_this.total);
}

@override
String toString() {
  final _this = this as SearchResponse;
  return 'SearchResponse(results: ${_this.results}, total: ${_this.total})';
}


}

/// @nodoc
abstract mixin class $SearchResponseCopyWith<$Res>  {
  factory $SearchResponseCopyWith(SearchResponse value, $Res Function(SearchResponse) _then) = _$SearchResponseCopyWithImpl;
@useResult
$Res call({
 List<SearchResultItem> results, int total
});




}
/// @nodoc
class _$SearchResponseCopyWithImpl<$Res>
    implements $SearchResponseCopyWith<$Res> {
  _$SearchResponseCopyWithImpl(this._self, this._then);

  final SearchResponse _self;
  final $Res Function(SearchResponse) _then;

/// Create a copy of SearchResponse
/// with the given fields replaced by the non-null parameter values.
@pragma('vm:prefer-inline') @override $Res call({Object? results = null,Object? total = null,}) {
  return _then(SearchResponse(
results: null == results ? _self.results : results // ignore: cast_nullable_to_non_nullable
as List<SearchResultItem>,total: null == total ? _self.total : total // ignore: cast_nullable_to_non_nullable
as int,
  ));
}

}


/// Adds pattern-matching-related methods to [SearchResponse].
extension SearchResponsePatterns on SearchResponse {
/// A variant of `map` that fallback to returning `orElse`.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case _:
///     return orElse();
/// }
/// ```

@optionalTypeArgs TResult maybeMap<TResult extends Object?>(TResult Function( _SearchResponse value)?  $default,{required TResult orElse(),}){
final _that = this;
switch (_that) {
case _SearchResponse() when $default != null:
return $default(_that);case _:
  return orElse();

}
}
/// A `switch`-like method, using callbacks.
///
/// Callbacks receives the raw object, upcasted.
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case final Subclass2 value:
///     return ...;
/// }
/// ```

@optionalTypeArgs TResult map<TResult extends Object?>(TResult Function( _SearchResponse value)  $default,){
final _that = this;
switch (_that) {
case _SearchResponse():
return $default(_that);case _:
  throw StateError('Unexpected subclass');

}
}
/// A variant of `map` that fallback to returning `null`.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case _:
///     return null;
/// }
/// ```

@optionalTypeArgs TResult? mapOrNull<TResult extends Object?>(TResult? Function( _SearchResponse value)?  $default,){
final _that = this;
switch (_that) {
case _SearchResponse() when $default != null:
return $default(_that);case _:
  return null;

}
}
/// A variant of `when` that fallback to an `orElse` callback.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case _:
///     return orElse();
/// }
/// ```

@optionalTypeArgs TResult maybeWhen<TResult extends Object?>(TResult Function( List<SearchResultItem> results,  int total)?  $default,{required TResult orElse(),}) {final _that = this;
switch (_that) {
case _SearchResponse() when $default != null:
return $default(_that.results,_that.total);case _:
  return orElse();

}
}
/// A `switch`-like method, using callbacks.
///
/// As opposed to `map`, this offers destructuring.
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case Subclass2(:final field2):
///     return ...;
/// }
/// ```

@optionalTypeArgs TResult when<TResult extends Object?>(TResult Function( List<SearchResultItem> results,  int total)  $default,) {final _that = this;
switch (_that) {
case _SearchResponse():
return $default(_that.results,_that.total);case _:
  throw StateError('Unexpected subclass');

}
}
/// A variant of `when` that fallback to returning `null`
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case _:
///     return null;
/// }
/// ```

@optionalTypeArgs TResult? whenOrNull<TResult extends Object?>(TResult? Function( List<SearchResultItem> results,  int total)?  $default,) {final _that = this;
switch (_that) {
case _SearchResponse() when $default != null:
return $default(_that.results,_that.total);case _:
  return null;

}
}

}

/// @nodoc
@JsonSerializable()

class _SearchResponse implements SearchResponse {
  const _SearchResponse({required  List<SearchResultItem> results, required this.total}): _results = results;
  factory _SearchResponse.fromJson(Map<String, dynamic> json) => _$SearchResponseFromJson(json);

 final  List<SearchResultItem> _results;
@override List<SearchResultItem> get results {
  if (_results is EqualUnmodifiableListView) return _results;
  // ignore: implicit_dynamic_type
  return EqualUnmodifiableListView(_results);
}

@override final  int total;

/// Create a copy of SearchResponse
/// with the given fields replaced by the non-null parameter values.
@override @JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
_$SearchResponseCopyWith<_SearchResponse> get copyWith => __$SearchResponseCopyWithImpl<_SearchResponse>(this, _$identity);

@override
Map<String, dynamic> toJson() {
  return _$SearchResponseToJson(this, );
}

@override
bool operator ==(Object other) {
    return identical(this, other) || (other.runtimeType == runtimeType&&other is _SearchResponse&&const DeepCollectionEquality().equals(other.results, _results)&&(identical(other.total, total) || other.total == total));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
    return Object.hash(runtimeType,const DeepCollectionEquality().hash(_results),total);
}

@override
String toString() {
    return 'SearchResponse(results: $results, total: $total)';
}


}

/// @nodoc
abstract mixin class _$SearchResponseCopyWith<$Res> implements $SearchResponseCopyWith<$Res> {
  factory _$SearchResponseCopyWith(_SearchResponse value, $Res Function(_SearchResponse) _then) = __$SearchResponseCopyWithImpl;
@override @useResult
$Res call({
 List<SearchResultItem> results, int total
});




}
/// @nodoc
class __$SearchResponseCopyWithImpl<$Res>
    implements _$SearchResponseCopyWith<$Res> {
  __$SearchResponseCopyWithImpl(this._self, this._then);

  final _SearchResponse _self;
  final $Res Function(_SearchResponse) _then;

/// Create a copy of SearchResponse
/// with the given fields replaced by the non-null parameter values.
@override @pragma('vm:prefer-inline') $Res call({Object? results = null,Object? total = null,}) {
  return _then(_SearchResponse(
results: null == results ? _self._results : results // ignore: cast_nullable_to_non_nullable
as List<SearchResultItem>,total: null == total ? _self.total : total // ignore: cast_nullable_to_non_nullable
as int,
  ));
}


}

/// @nodoc
mixin _$SearchParams {

 String? get q; String? get pharmacyId; double? get latitude; double? get longitude; double? get radiusKm; String? get fulfillmentType; int? get page; int? get limit;
/// Create a copy of SearchParams
/// with the given fields replaced by the non-null parameter values.
@JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
$SearchParamsCopyWith<SearchParams> get copyWith => _$SearchParamsCopyWithImpl<SearchParams>(this as SearchParams, _$identity);



@override
bool operator ==(Object other) {
  final _this = this as SearchParams;
  return identical(this, other) || (other.runtimeType == runtimeType&&other is SearchParams&&(identical(other.q, _this.q) || other.q == _this.q)&&(identical(other.pharmacyId, _this.pharmacyId) || other.pharmacyId == _this.pharmacyId)&&(identical(other.latitude, _this.latitude) || other.latitude == _this.latitude)&&(identical(other.longitude, _this.longitude) || other.longitude == _this.longitude)&&(identical(other.radiusKm, _this.radiusKm) || other.radiusKm == _this.radiusKm)&&(identical(other.fulfillmentType, _this.fulfillmentType) || other.fulfillmentType == _this.fulfillmentType)&&(identical(other.page, _this.page) || other.page == _this.page)&&(identical(other.limit, _this.limit) || other.limit == _this.limit));
}


@override
int get hashCode {
  final _this = this as SearchParams;
  return Object.hash(runtimeType,_this.q,_this.pharmacyId,_this.latitude,_this.longitude,_this.radiusKm,_this.fulfillmentType,_this.page,_this.limit);
}

@override
String toString() {
  final _this = this as SearchParams;
  return 'SearchParams(q: ${_this.q}, pharmacyId: ${_this.pharmacyId}, latitude: ${_this.latitude}, longitude: ${_this.longitude}, radiusKm: ${_this.radiusKm}, fulfillmentType: ${_this.fulfillmentType}, page: ${_this.page}, limit: ${_this.limit})';
}


}

/// @nodoc
abstract mixin class $SearchParamsCopyWith<$Res>  {
  factory $SearchParamsCopyWith(SearchParams value, $Res Function(SearchParams) _then) = _$SearchParamsCopyWithImpl;
@useResult
$Res call({
 String? q, String? pharmacyId, double? latitude, double? longitude, double? radiusKm, String? fulfillmentType, int? page, int? limit
});




}
/// @nodoc
class _$SearchParamsCopyWithImpl<$Res>
    implements $SearchParamsCopyWith<$Res> {
  _$SearchParamsCopyWithImpl(this._self, this._then);

  final SearchParams _self;
  final $Res Function(SearchParams) _then;

/// Create a copy of SearchParams
/// with the given fields replaced by the non-null parameter values.
@pragma('vm:prefer-inline') @override $Res call({Object? q = freezed,Object? pharmacyId = freezed,Object? latitude = freezed,Object? longitude = freezed,Object? radiusKm = freezed,Object? fulfillmentType = freezed,Object? page = freezed,Object? limit = freezed,}) {
  return _then(SearchParams(
q: freezed == q ? _self.q : q // ignore: cast_nullable_to_non_nullable
as String?,pharmacyId: freezed == pharmacyId ? _self.pharmacyId : pharmacyId // ignore: cast_nullable_to_non_nullable
as String?,latitude: freezed == latitude ? _self.latitude : latitude // ignore: cast_nullable_to_non_nullable
as double?,longitude: freezed == longitude ? _self.longitude : longitude // ignore: cast_nullable_to_non_nullable
as double?,radiusKm: freezed == radiusKm ? _self.radiusKm : radiusKm // ignore: cast_nullable_to_non_nullable
as double?,fulfillmentType: freezed == fulfillmentType ? _self.fulfillmentType : fulfillmentType // ignore: cast_nullable_to_non_nullable
as String?,page: freezed == page ? _self.page : page // ignore: cast_nullable_to_non_nullable
as int?,limit: freezed == limit ? _self.limit : limit // ignore: cast_nullable_to_non_nullable
as int?,
  ));
}

}


/// Adds pattern-matching-related methods to [SearchParams].
extension SearchParamsPatterns on SearchParams {
/// A variant of `map` that fallback to returning `orElse`.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case _:
///     return orElse();
/// }
/// ```

@optionalTypeArgs TResult maybeMap<TResult extends Object?>(TResult Function( _SearchParams value)?  $default,{required TResult orElse(),}){
final _that = this;
switch (_that) {
case _SearchParams() when $default != null:
return $default(_that);case _:
  return orElse();

}
}
/// A `switch`-like method, using callbacks.
///
/// Callbacks receives the raw object, upcasted.
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case final Subclass2 value:
///     return ...;
/// }
/// ```

@optionalTypeArgs TResult map<TResult extends Object?>(TResult Function( _SearchParams value)  $default,){
final _that = this;
switch (_that) {
case _SearchParams():
return $default(_that);case _:
  throw StateError('Unexpected subclass');

}
}
/// A variant of `map` that fallback to returning `null`.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case _:
///     return null;
/// }
/// ```

@optionalTypeArgs TResult? mapOrNull<TResult extends Object?>(TResult? Function( _SearchParams value)?  $default,){
final _that = this;
switch (_that) {
case _SearchParams() when $default != null:
return $default(_that);case _:
  return null;

}
}
/// A variant of `when` that fallback to an `orElse` callback.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case _:
///     return orElse();
/// }
/// ```

@optionalTypeArgs TResult maybeWhen<TResult extends Object?>(TResult Function( String? q,  String? pharmacyId,  double? latitude,  double? longitude,  double? radiusKm,  String? fulfillmentType,  int? page,  int? limit)?  $default,{required TResult orElse(),}) {final _that = this;
switch (_that) {
case _SearchParams() when $default != null:
return $default(_that.q,_that.pharmacyId,_that.latitude,_that.longitude,_that.radiusKm,_that.fulfillmentType,_that.page,_that.limit);case _:
  return orElse();

}
}
/// A `switch`-like method, using callbacks.
///
/// As opposed to `map`, this offers destructuring.
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case Subclass2(:final field2):
///     return ...;
/// }
/// ```

@optionalTypeArgs TResult when<TResult extends Object?>(TResult Function( String? q,  String? pharmacyId,  double? latitude,  double? longitude,  double? radiusKm,  String? fulfillmentType,  int? page,  int? limit)  $default,) {final _that = this;
switch (_that) {
case _SearchParams():
return $default(_that.q,_that.pharmacyId,_that.latitude,_that.longitude,_that.radiusKm,_that.fulfillmentType,_that.page,_that.limit);case _:
  throw StateError('Unexpected subclass');

}
}
/// A variant of `when` that fallback to returning `null`
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case _:
///     return null;
/// }
/// ```

@optionalTypeArgs TResult? whenOrNull<TResult extends Object?>(TResult? Function( String? q,  String? pharmacyId,  double? latitude,  double? longitude,  double? radiusKm,  String? fulfillmentType,  int? page,  int? limit)?  $default,) {final _that = this;
switch (_that) {
case _SearchParams() when $default != null:
return $default(_that.q,_that.pharmacyId,_that.latitude,_that.longitude,_that.radiusKm,_that.fulfillmentType,_that.page,_that.limit);case _:
  return null;

}
}

}

/// @nodoc


class _SearchParams extends SearchParams {
  const _SearchParams({this.q, this.pharmacyId, this.latitude, this.longitude, this.radiusKm, this.fulfillmentType, this.page, this.limit}): super._();
  

@override final  String? q;
@override final  String? pharmacyId;
@override final  double? latitude;
@override final  double? longitude;
@override final  double? radiusKm;
@override final  String? fulfillmentType;
@override final  int? page;
@override final  int? limit;

/// Create a copy of SearchParams
/// with the given fields replaced by the non-null parameter values.
@override @JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
_$SearchParamsCopyWith<_SearchParams> get copyWith => __$SearchParamsCopyWithImpl<_SearchParams>(this, _$identity);



@override
bool operator ==(Object other) {
    return identical(this, other) || (other.runtimeType == runtimeType&&other is _SearchParams&&(identical(other.q, q) || other.q == q)&&(identical(other.pharmacyId, pharmacyId) || other.pharmacyId == pharmacyId)&&(identical(other.latitude, latitude) || other.latitude == latitude)&&(identical(other.longitude, longitude) || other.longitude == longitude)&&(identical(other.radiusKm, radiusKm) || other.radiusKm == radiusKm)&&(identical(other.fulfillmentType, fulfillmentType) || other.fulfillmentType == fulfillmentType)&&(identical(other.page, page) || other.page == page)&&(identical(other.limit, limit) || other.limit == limit));
}


@override
int get hashCode {
    return Object.hash(runtimeType,q,pharmacyId,latitude,longitude,radiusKm,fulfillmentType,page,limit);
}

@override
String toString() {
    return 'SearchParams(q: $q, pharmacyId: $pharmacyId, latitude: $latitude, longitude: $longitude, radiusKm: $radiusKm, fulfillmentType: $fulfillmentType, page: $page, limit: $limit)';
}


}

/// @nodoc
abstract mixin class _$SearchParamsCopyWith<$Res> implements $SearchParamsCopyWith<$Res> {
  factory _$SearchParamsCopyWith(_SearchParams value, $Res Function(_SearchParams) _then) = __$SearchParamsCopyWithImpl;
@override @useResult
$Res call({
 String? q, String? pharmacyId, double? latitude, double? longitude, double? radiusKm, String? fulfillmentType, int? page, int? limit
});




}
/// @nodoc
class __$SearchParamsCopyWithImpl<$Res>
    implements _$SearchParamsCopyWith<$Res> {
  __$SearchParamsCopyWithImpl(this._self, this._then);

  final _SearchParams _self;
  final $Res Function(_SearchParams) _then;

/// Create a copy of SearchParams
/// with the given fields replaced by the non-null parameter values.
@override @pragma('vm:prefer-inline') $Res call({Object? q = freezed,Object? pharmacyId = freezed,Object? latitude = freezed,Object? longitude = freezed,Object? radiusKm = freezed,Object? fulfillmentType = freezed,Object? page = freezed,Object? limit = freezed,}) {
  return _then(_SearchParams(
q: freezed == q ? _self.q : q // ignore: cast_nullable_to_non_nullable
as String?,pharmacyId: freezed == pharmacyId ? _self.pharmacyId : pharmacyId // ignore: cast_nullable_to_non_nullable
as String?,latitude: freezed == latitude ? _self.latitude : latitude // ignore: cast_nullable_to_non_nullable
as double?,longitude: freezed == longitude ? _self.longitude : longitude // ignore: cast_nullable_to_non_nullable
as double?,radiusKm: freezed == radiusKm ? _self.radiusKm : radiusKm // ignore: cast_nullable_to_non_nullable
as double?,fulfillmentType: freezed == fulfillmentType ? _self.fulfillmentType : fulfillmentType // ignore: cast_nullable_to_non_nullable
as String?,page: freezed == page ? _self.page : page // ignore: cast_nullable_to_non_nullable
as int?,limit: freezed == limit ? _self.limit : limit // ignore: cast_nullable_to_non_nullable
as int?,
  ));
}


}

// dart format on
