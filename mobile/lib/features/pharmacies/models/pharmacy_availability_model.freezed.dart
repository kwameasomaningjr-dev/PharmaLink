// GENERATED CODE - DO NOT MODIFY BY HAND
// coverage:ignore-file
// ignore_for_file: type=lint, type=warning, deprecated_member_use, deprecated_member_use_from_same_package
// ignore_for_file: unused_element, deprecated_member_use, deprecated_member_use_from_same_package, use_function_type_syntax_for_parameters, unnecessary_const, avoid_init_to_null, invalid_override_different_default_values_named, prefer_expression_function_bodies, annotate_overrides, invalid_annotation_target, unnecessary_question_mark

part of 'pharmacy_availability_model.dart';

// **************************************************************************
// FreezedGenerator
// **************************************************************************

// GENERATED CODE - DO NOT MODIFY BY HAND
// dart format off
T _$identity<T>(T value) => value;

/// @nodoc
mixin _$PharmacyAvailability {

 String get pharmacyId; String get pharmacyName; String get addressLine; String get city; String get region; double get latitude; double get longitude; String get phone; double? get distanceKm; AvailabilityStatus get availabilityStatus; String get lastUpdated; int? get priceMinor; String? get priceFormatted; bool? get inStock;
/// Create a copy of PharmacyAvailability
/// with the given fields replaced by the non-null parameter values.
@JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
$PharmacyAvailabilityCopyWith<PharmacyAvailability> get copyWith => _$PharmacyAvailabilityCopyWithImpl<PharmacyAvailability>(this as PharmacyAvailability, _$identity);

  /// Serializes this PharmacyAvailability to a JSON map.
  Map<String, dynamic> toJson();


@override
bool operator ==(Object other) {
  final _this = this as PharmacyAvailability;
  return identical(this, other) || (other.runtimeType == runtimeType&&other is PharmacyAvailability&&(identical(other.pharmacyId, _this.pharmacyId) || other.pharmacyId == _this.pharmacyId)&&(identical(other.pharmacyName, _this.pharmacyName) || other.pharmacyName == _this.pharmacyName)&&(identical(other.addressLine, _this.addressLine) || other.addressLine == _this.addressLine)&&(identical(other.city, _this.city) || other.city == _this.city)&&(identical(other.region, _this.region) || other.region == _this.region)&&(identical(other.latitude, _this.latitude) || other.latitude == _this.latitude)&&(identical(other.longitude, _this.longitude) || other.longitude == _this.longitude)&&(identical(other.phone, _this.phone) || other.phone == _this.phone)&&(identical(other.distanceKm, _this.distanceKm) || other.distanceKm == _this.distanceKm)&&(identical(other.availabilityStatus, _this.availabilityStatus) || other.availabilityStatus == _this.availabilityStatus)&&(identical(other.lastUpdated, _this.lastUpdated) || other.lastUpdated == _this.lastUpdated)&&(identical(other.priceMinor, _this.priceMinor) || other.priceMinor == _this.priceMinor)&&(identical(other.priceFormatted, _this.priceFormatted) || other.priceFormatted == _this.priceFormatted)&&(identical(other.inStock, _this.inStock) || other.inStock == _this.inStock));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
  final _this = this as PharmacyAvailability;
  return Object.hash(runtimeType,_this.pharmacyId,_this.pharmacyName,_this.addressLine,_this.city,_this.region,_this.latitude,_this.longitude,_this.phone,_this.distanceKm,_this.availabilityStatus,_this.lastUpdated,_this.priceMinor,_this.priceFormatted,_this.inStock);
}

@override
String toString() {
  final _this = this as PharmacyAvailability;
  return 'PharmacyAvailability(pharmacyId: ${_this.pharmacyId}, pharmacyName: ${_this.pharmacyName}, addressLine: ${_this.addressLine}, city: ${_this.city}, region: ${_this.region}, latitude: ${_this.latitude}, longitude: ${_this.longitude}, phone: ${_this.phone}, distanceKm: ${_this.distanceKm}, availabilityStatus: ${_this.availabilityStatus}, lastUpdated: ${_this.lastUpdated}, priceMinor: ${_this.priceMinor}, priceFormatted: ${_this.priceFormatted}, inStock: ${_this.inStock})';
}


}

/// @nodoc
abstract mixin class $PharmacyAvailabilityCopyWith<$Res>  {
  factory $PharmacyAvailabilityCopyWith(PharmacyAvailability value, $Res Function(PharmacyAvailability) _then) = _$PharmacyAvailabilityCopyWithImpl;
@useResult
$Res call({
 String pharmacyId, String pharmacyName, String addressLine, String city, String region, double latitude, double longitude, String phone, double? distanceKm, AvailabilityStatus availabilityStatus, String lastUpdated, int? priceMinor, String? priceFormatted, bool? inStock
});


$AvailabilityStatusCopyWith<$Res> get availabilityStatus;

}
/// @nodoc
class _$PharmacyAvailabilityCopyWithImpl<$Res>
    implements $PharmacyAvailabilityCopyWith<$Res> {
  _$PharmacyAvailabilityCopyWithImpl(this._self, this._then);

  final PharmacyAvailability _self;
  final $Res Function(PharmacyAvailability) _then;

/// Create a copy of PharmacyAvailability
/// with the given fields replaced by the non-null parameter values.
@pragma('vm:prefer-inline') @override $Res call({Object? pharmacyId = null,Object? pharmacyName = null,Object? addressLine = null,Object? city = null,Object? region = null,Object? latitude = null,Object? longitude = null,Object? phone = null,Object? distanceKm = freezed,Object? availabilityStatus = null,Object? lastUpdated = null,Object? priceMinor = freezed,Object? priceFormatted = freezed,Object? inStock = freezed,}) {
  return _then(PharmacyAvailability(
pharmacyId: null == pharmacyId ? _self.pharmacyId : pharmacyId // ignore: cast_nullable_to_non_nullable
as String,pharmacyName: null == pharmacyName ? _self.pharmacyName : pharmacyName // ignore: cast_nullable_to_non_nullable
as String,addressLine: null == addressLine ? _self.addressLine : addressLine // ignore: cast_nullable_to_non_nullable
as String,city: null == city ? _self.city : city // ignore: cast_nullable_to_non_nullable
as String,region: null == region ? _self.region : region // ignore: cast_nullable_to_non_nullable
as String,latitude: null == latitude ? _self.latitude : latitude // ignore: cast_nullable_to_non_nullable
as double,longitude: null == longitude ? _self.longitude : longitude // ignore: cast_nullable_to_non_nullable
as double,phone: null == phone ? _self.phone : phone // ignore: cast_nullable_to_non_nullable
as String,distanceKm: freezed == distanceKm ? _self.distanceKm : distanceKm // ignore: cast_nullable_to_non_nullable
as double?,availabilityStatus: null == availabilityStatus ? _self.availabilityStatus : availabilityStatus // ignore: cast_nullable_to_non_nullable
as AvailabilityStatus,lastUpdated: null == lastUpdated ? _self.lastUpdated : lastUpdated // ignore: cast_nullable_to_non_nullable
as String,priceMinor: freezed == priceMinor ? _self.priceMinor : priceMinor // ignore: cast_nullable_to_non_nullable
as int?,priceFormatted: freezed == priceFormatted ? _self.priceFormatted : priceFormatted // ignore: cast_nullable_to_non_nullable
as String?,inStock: freezed == inStock ? _self.inStock : inStock // ignore: cast_nullable_to_non_nullable
as bool?,
  ));
}
/// Create a copy of PharmacyAvailability
/// with the given fields replaced by the non-null parameter values.
@override
@pragma('vm:prefer-inline')
$AvailabilityStatusCopyWith<$Res> get availabilityStatus {
  
  return $AvailabilityStatusCopyWith<$Res>(_self.availabilityStatus, (value) {
    return _then(_self.copyWith(availabilityStatus: value));
  });
}
}


/// Adds pattern-matching-related methods to [PharmacyAvailability].
extension PharmacyAvailabilityPatterns on PharmacyAvailability {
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

@optionalTypeArgs TResult maybeMap<TResult extends Object?>(TResult Function( _PharmacyAvailability value)?  $default,{required TResult orElse(),}){
final _that = this;
switch (_that) {
case _PharmacyAvailability() when $default != null:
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

@optionalTypeArgs TResult map<TResult extends Object?>(TResult Function( _PharmacyAvailability value)  $default,){
final _that = this;
switch (_that) {
case _PharmacyAvailability():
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

@optionalTypeArgs TResult? mapOrNull<TResult extends Object?>(TResult? Function( _PharmacyAvailability value)?  $default,){
final _that = this;
switch (_that) {
case _PharmacyAvailability() when $default != null:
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

@optionalTypeArgs TResult maybeWhen<TResult extends Object?>(TResult Function( String pharmacyId,  String pharmacyName,  String addressLine,  String city,  String region,  double latitude,  double longitude,  String phone,  double? distanceKm,  AvailabilityStatus availabilityStatus,  String lastUpdated,  int? priceMinor,  String? priceFormatted,  bool? inStock)?  $default,{required TResult orElse(),}) {final _that = this;
switch (_that) {
case _PharmacyAvailability() when $default != null:
return $default(_that.pharmacyId,_that.pharmacyName,_that.addressLine,_that.city,_that.region,_that.latitude,_that.longitude,_that.phone,_that.distanceKm,_that.availabilityStatus,_that.lastUpdated,_that.priceMinor,_that.priceFormatted,_that.inStock);case _:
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

@optionalTypeArgs TResult when<TResult extends Object?>(TResult Function( String pharmacyId,  String pharmacyName,  String addressLine,  String city,  String region,  double latitude,  double longitude,  String phone,  double? distanceKm,  AvailabilityStatus availabilityStatus,  String lastUpdated,  int? priceMinor,  String? priceFormatted,  bool? inStock)  $default,) {final _that = this;
switch (_that) {
case _PharmacyAvailability():
return $default(_that.pharmacyId,_that.pharmacyName,_that.addressLine,_that.city,_that.region,_that.latitude,_that.longitude,_that.phone,_that.distanceKm,_that.availabilityStatus,_that.lastUpdated,_that.priceMinor,_that.priceFormatted,_that.inStock);case _:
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

@optionalTypeArgs TResult? whenOrNull<TResult extends Object?>(TResult? Function( String pharmacyId,  String pharmacyName,  String addressLine,  String city,  String region,  double latitude,  double longitude,  String phone,  double? distanceKm,  AvailabilityStatus availabilityStatus,  String lastUpdated,  int? priceMinor,  String? priceFormatted,  bool? inStock)?  $default,) {final _that = this;
switch (_that) {
case _PharmacyAvailability() when $default != null:
return $default(_that.pharmacyId,_that.pharmacyName,_that.addressLine,_that.city,_that.region,_that.latitude,_that.longitude,_that.phone,_that.distanceKm,_that.availabilityStatus,_that.lastUpdated,_that.priceMinor,_that.priceFormatted,_that.inStock);case _:
  return null;

}
}

}

/// @nodoc
@JsonSerializable()

class _PharmacyAvailability implements PharmacyAvailability {
  const _PharmacyAvailability({required this.pharmacyId, required this.pharmacyName, required this.addressLine, required this.city, required this.region, required this.latitude, required this.longitude, required this.phone, required this.distanceKm, required this.availabilityStatus, required this.lastUpdated, required this.priceMinor, required this.priceFormatted, required this.inStock});
  factory _PharmacyAvailability.fromJson(Map<String, dynamic> json) => _$PharmacyAvailabilityFromJson(json);

@override final  String pharmacyId;
@override final  String pharmacyName;
@override final  String addressLine;
@override final  String city;
@override final  String region;
@override final  double latitude;
@override final  double longitude;
@override final  String phone;
@override final  double? distanceKm;
@override final  AvailabilityStatus availabilityStatus;
@override final  String lastUpdated;
@override final  int? priceMinor;
@override final  String? priceFormatted;
@override final  bool? inStock;

/// Create a copy of PharmacyAvailability
/// with the given fields replaced by the non-null parameter values.
@override @JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
_$PharmacyAvailabilityCopyWith<_PharmacyAvailability> get copyWith => __$PharmacyAvailabilityCopyWithImpl<_PharmacyAvailability>(this, _$identity);

@override
Map<String, dynamic> toJson() {
  return _$PharmacyAvailabilityToJson(this, );
}

@override
bool operator ==(Object other) {
    return identical(this, other) || (other.runtimeType == runtimeType&&other is _PharmacyAvailability&&(identical(other.pharmacyId, pharmacyId) || other.pharmacyId == pharmacyId)&&(identical(other.pharmacyName, pharmacyName) || other.pharmacyName == pharmacyName)&&(identical(other.addressLine, addressLine) || other.addressLine == addressLine)&&(identical(other.city, city) || other.city == city)&&(identical(other.region, region) || other.region == region)&&(identical(other.latitude, latitude) || other.latitude == latitude)&&(identical(other.longitude, longitude) || other.longitude == longitude)&&(identical(other.phone, phone) || other.phone == phone)&&(identical(other.distanceKm, distanceKm) || other.distanceKm == distanceKm)&&(identical(other.availabilityStatus, availabilityStatus) || other.availabilityStatus == availabilityStatus)&&(identical(other.lastUpdated, lastUpdated) || other.lastUpdated == lastUpdated)&&(identical(other.priceMinor, priceMinor) || other.priceMinor == priceMinor)&&(identical(other.priceFormatted, priceFormatted) || other.priceFormatted == priceFormatted)&&(identical(other.inStock, inStock) || other.inStock == inStock));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
    return Object.hash(runtimeType,pharmacyId,pharmacyName,addressLine,city,region,latitude,longitude,phone,distanceKm,availabilityStatus,lastUpdated,priceMinor,priceFormatted,inStock);
}

@override
String toString() {
    return 'PharmacyAvailability(pharmacyId: $pharmacyId, pharmacyName: $pharmacyName, addressLine: $addressLine, city: $city, region: $region, latitude: $latitude, longitude: $longitude, phone: $phone, distanceKm: $distanceKm, availabilityStatus: $availabilityStatus, lastUpdated: $lastUpdated, priceMinor: $priceMinor, priceFormatted: $priceFormatted, inStock: $inStock)';
}


}

/// @nodoc
abstract mixin class _$PharmacyAvailabilityCopyWith<$Res> implements $PharmacyAvailabilityCopyWith<$Res> {
  factory _$PharmacyAvailabilityCopyWith(_PharmacyAvailability value, $Res Function(_PharmacyAvailability) _then) = __$PharmacyAvailabilityCopyWithImpl;
@override @useResult
$Res call({
 String pharmacyId, String pharmacyName, String addressLine, String city, String region, double latitude, double longitude, String phone, double? distanceKm, AvailabilityStatus availabilityStatus, String lastUpdated, int? priceMinor, String? priceFormatted, bool? inStock
});


@override $AvailabilityStatusCopyWith<$Res> get availabilityStatus;

}
/// @nodoc
class __$PharmacyAvailabilityCopyWithImpl<$Res>
    implements _$PharmacyAvailabilityCopyWith<$Res> {
  __$PharmacyAvailabilityCopyWithImpl(this._self, this._then);

  final _PharmacyAvailability _self;
  final $Res Function(_PharmacyAvailability) _then;

/// Create a copy of PharmacyAvailability
/// with the given fields replaced by the non-null parameter values.
@override @pragma('vm:prefer-inline') $Res call({Object? pharmacyId = null,Object? pharmacyName = null,Object? addressLine = null,Object? city = null,Object? region = null,Object? latitude = null,Object? longitude = null,Object? phone = null,Object? distanceKm = freezed,Object? availabilityStatus = null,Object? lastUpdated = null,Object? priceMinor = freezed,Object? priceFormatted = freezed,Object? inStock = freezed,}) {
  return _then(_PharmacyAvailability(
pharmacyId: null == pharmacyId ? _self.pharmacyId : pharmacyId // ignore: cast_nullable_to_non_nullable
as String,pharmacyName: null == pharmacyName ? _self.pharmacyName : pharmacyName // ignore: cast_nullable_to_non_nullable
as String,addressLine: null == addressLine ? _self.addressLine : addressLine // ignore: cast_nullable_to_non_nullable
as String,city: null == city ? _self.city : city // ignore: cast_nullable_to_non_nullable
as String,region: null == region ? _self.region : region // ignore: cast_nullable_to_non_nullable
as String,latitude: null == latitude ? _self.latitude : latitude // ignore: cast_nullable_to_non_nullable
as double,longitude: null == longitude ? _self.longitude : longitude // ignore: cast_nullable_to_non_nullable
as double,phone: null == phone ? _self.phone : phone // ignore: cast_nullable_to_non_nullable
as String,distanceKm: freezed == distanceKm ? _self.distanceKm : distanceKm // ignore: cast_nullable_to_non_nullable
as double?,availabilityStatus: null == availabilityStatus ? _self.availabilityStatus : availabilityStatus // ignore: cast_nullable_to_non_nullable
as AvailabilityStatus,lastUpdated: null == lastUpdated ? _self.lastUpdated : lastUpdated // ignore: cast_nullable_to_non_nullable
as String,priceMinor: freezed == priceMinor ? _self.priceMinor : priceMinor // ignore: cast_nullable_to_non_nullable
as int?,priceFormatted: freezed == priceFormatted ? _self.priceFormatted : priceFormatted // ignore: cast_nullable_to_non_nullable
as String?,inStock: freezed == inStock ? _self.inStock : inStock // ignore: cast_nullable_to_non_nullable
as bool?,
  ));
}

/// Create a copy of PharmacyAvailability
/// with the given fields replaced by the non-null parameter values.
@override
@pragma('vm:prefer-inline')
$AvailabilityStatusCopyWith<$Res> get availabilityStatus {
  
  return $AvailabilityStatusCopyWith<$Res>(_self.availabilityStatus, (value) {
    return _then(_self.copyWith(availabilityStatus: value));
  });
}
}

AvailabilityStatus _$AvailabilityStatusFromJson(
  Map<String, dynamic> json
) {
        switch (json['runtimeType']) {
                  case 'available':
          return Available.fromJson(
            json
          );
                case 'limited':
          return Limited.fromJson(
            json
          );
                case 'outOfStock':
          return OutOfStock.fromJson(
            json
          );
                case 'unknown':
          return Unknown.fromJson(
            json
          );
        
          default:
            throw CheckedFromJsonException(
  json,
  'runtimeType',
  'AvailabilityStatus',
  'Invalid union type "${json['runtimeType']}"!'
);
        }
      
}

/// @nodoc
mixin _$AvailabilityStatus {



  /// Serializes this AvailabilityStatus to a JSON map.
  Map<String, dynamic> toJson();


@override
bool operator ==(Object other) {
    return identical(this, other) || (other.runtimeType == runtimeType&&other is AvailabilityStatus);
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode => runtimeType.hashCode;

@override
String toString() {
    return 'AvailabilityStatus()';
}


}

/// @nodoc
class $AvailabilityStatusCopyWith<$Res>  {
$AvailabilityStatusCopyWith(AvailabilityStatus _, $Res Function(AvailabilityStatus) __);
}


/// Adds pattern-matching-related methods to [AvailabilityStatus].
extension AvailabilityStatusPatterns on AvailabilityStatus {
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

@optionalTypeArgs TResult maybeMap<TResult extends Object?>({TResult Function( Available value)?  available,TResult Function( Limited value)?  limited,TResult Function( OutOfStock value)?  outOfStock,TResult Function( Unknown value)?  unknown,required TResult orElse(),}){
final _that = this;
switch (_that) {
case Available() when available != null:
return available(_that);case Limited() when limited != null:
return limited(_that);case OutOfStock() when outOfStock != null:
return outOfStock(_that);case Unknown() when unknown != null:
return unknown(_that);case _:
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

@optionalTypeArgs TResult map<TResult extends Object?>({required TResult Function( Available value)  available,required TResult Function( Limited value)  limited,required TResult Function( OutOfStock value)  outOfStock,required TResult Function( Unknown value)  unknown,}){
final _that = this;
switch (_that) {
case Available():
return available(_that);case Limited():
return limited(_that);case OutOfStock():
return outOfStock(_that);case Unknown():
return unknown(_that);case _:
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

@optionalTypeArgs TResult? mapOrNull<TResult extends Object?>({TResult? Function( Available value)?  available,TResult? Function( Limited value)?  limited,TResult? Function( OutOfStock value)?  outOfStock,TResult? Function( Unknown value)?  unknown,}){
final _that = this;
switch (_that) {
case Available() when available != null:
return available(_that);case Limited() when limited != null:
return limited(_that);case OutOfStock() when outOfStock != null:
return outOfStock(_that);case Unknown() when unknown != null:
return unknown(_that);case _:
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

@optionalTypeArgs TResult maybeWhen<TResult extends Object?>({TResult Function()?  available,TResult Function()?  limited,TResult Function()?  outOfStock,TResult Function()?  unknown,required TResult orElse(),}) {final _that = this;
switch (_that) {
case Available() when available != null:
return available();case Limited() when limited != null:
return limited();case OutOfStock() when outOfStock != null:
return outOfStock();case Unknown() when unknown != null:
return unknown();case _:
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

@optionalTypeArgs TResult when<TResult extends Object?>({required TResult Function()  available,required TResult Function()  limited,required TResult Function()  outOfStock,required TResult Function()  unknown,}) {final _that = this;
switch (_that) {
case Available():
return available();case Limited():
return limited();case OutOfStock():
return outOfStock();case Unknown():
return unknown();case _:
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

@optionalTypeArgs TResult? whenOrNull<TResult extends Object?>({TResult? Function()?  available,TResult? Function()?  limited,TResult? Function()?  outOfStock,TResult? Function()?  unknown,}) {final _that = this;
switch (_that) {
case Available() when available != null:
return available();case Limited() when limited != null:
return limited();case OutOfStock() when outOfStock != null:
return outOfStock();case Unknown() when unknown != null:
return unknown();case _:
  return null;

}
}

}

/// @nodoc
@JsonSerializable()

class Available implements AvailabilityStatus {
  const Available({ String? $type}): $type = $type ?? 'available';
  factory Available.fromJson(Map<String, dynamic> json) => _$AvailableFromJson(json);



@JsonKey(name: 'runtimeType')
final String $type;



@override
Map<String, dynamic> toJson() {
  return _$AvailableToJson(this, );
}

@override
bool operator ==(Object other) {
    return identical(this, other) || (other.runtimeType == runtimeType&&other is Available);
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode => runtimeType.hashCode;

@override
String toString() {
    return 'AvailabilityStatus.available()';
}


}




/// @nodoc
@JsonSerializable()

class Limited implements AvailabilityStatus {
  const Limited({ String? $type}): $type = $type ?? 'limited';
  factory Limited.fromJson(Map<String, dynamic> json) => _$LimitedFromJson(json);



@JsonKey(name: 'runtimeType')
final String $type;



@override
Map<String, dynamic> toJson() {
  return _$LimitedToJson(this, );
}

@override
bool operator ==(Object other) {
    return identical(this, other) || (other.runtimeType == runtimeType&&other is Limited);
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode => runtimeType.hashCode;

@override
String toString() {
    return 'AvailabilityStatus.limited()';
}


}




/// @nodoc
@JsonSerializable()

class OutOfStock implements AvailabilityStatus {
  const OutOfStock({ String? $type}): $type = $type ?? 'outOfStock';
  factory OutOfStock.fromJson(Map<String, dynamic> json) => _$OutOfStockFromJson(json);



@JsonKey(name: 'runtimeType')
final String $type;



@override
Map<String, dynamic> toJson() {
  return _$OutOfStockToJson(this, );
}

@override
bool operator ==(Object other) {
    return identical(this, other) || (other.runtimeType == runtimeType&&other is OutOfStock);
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode => runtimeType.hashCode;

@override
String toString() {
    return 'AvailabilityStatus.outOfStock()';
}


}




/// @nodoc
@JsonSerializable()

class Unknown implements AvailabilityStatus {
  const Unknown({ String? $type}): $type = $type ?? 'unknown';
  factory Unknown.fromJson(Map<String, dynamic> json) => _$UnknownFromJson(json);



@JsonKey(name: 'runtimeType')
final String $type;



@override
Map<String, dynamic> toJson() {
  return _$UnknownToJson(this, );
}

@override
bool operator ==(Object other) {
    return identical(this, other) || (other.runtimeType == runtimeType&&other is Unknown);
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode => runtimeType.hashCode;

@override
String toString() {
    return 'AvailabilityStatus.unknown()';
}


}




// dart format on
