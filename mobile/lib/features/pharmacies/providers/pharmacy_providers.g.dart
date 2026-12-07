// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'pharmacy_providers.dart';

// **************************************************************************
// RiverpodGenerator
// **************************************************************************

// GENERATED CODE - DO NOT MODIFY BY HAND
// ignore_for_file: type=lint, type=warning

@ProviderFor(PharmacyAvailabilityNotifier)
final pharmacyAvailabilityProvider = PharmacyAvailabilityNotifierProvider._();

final class PharmacyAvailabilityNotifierProvider
    extends
        $NotifierProvider<
          PharmacyAvailabilityNotifier,
          AsyncValue<List<PharmacyAvailability>>
        > {
  PharmacyAvailabilityNotifierProvider._()
    : super(
        from: null,
        argument: null,
        retry: null,
        name: r'pharmacyAvailabilityProvider',
        isAutoDispose: true,
        dependencies: null,
        $allTransitiveDependencies: null,
      );

  @override
  String debugGetCreateSourceHash() => _$pharmacyAvailabilityNotifierHash();

  @$internal
  @override
  PharmacyAvailabilityNotifier create() => PharmacyAvailabilityNotifier();

  /// {@macro riverpod.override_with_value}
  Override overrideWithValue(AsyncValue<List<PharmacyAvailability>> value) {
    return $ProviderOverride(
      origin: this,
      providerOverride:
          $SyncValueProvider<AsyncValue<List<PharmacyAvailability>>>(value),
    );
  }
}

String _$pharmacyAvailabilityNotifierHash() =>
    r'f53647ca1facd72cbe9b7d421d3cbd8c150d35af';

abstract class _$PharmacyAvailabilityNotifier
    extends $Notifier<AsyncValue<List<PharmacyAvailability>>> {
  AsyncValue<List<PharmacyAvailability>> build();
  @$mustCallSuper
  @override
  WhenComplete runBuild() {
    final ref =
        this.ref
            as $Ref<
              AsyncValue<List<PharmacyAvailability>>,
              AsyncValue<List<PharmacyAvailability>>
            >;
    final element =
        ref.element
            as $ClassProviderElement<
              AnyNotifier<
                AsyncValue<List<PharmacyAvailability>>,
                AsyncValue<List<PharmacyAvailability>>
              >,
              AsyncValue<List<PharmacyAvailability>>,
              Object?,
              Object?
            >;
    return element.handleCreate(ref, build);
  }
}

@ProviderFor(UserLocationNotifier)
final userLocationProvider = UserLocationNotifierProvider._();

final class UserLocationNotifierProvider
    extends
        $NotifierProvider<
          UserLocationNotifier,
          ({double latitude, double longitude})?
        > {
  UserLocationNotifierProvider._()
    : super(
        from: null,
        argument: null,
        retry: null,
        name: r'userLocationProvider',
        isAutoDispose: true,
        dependencies: null,
        $allTransitiveDependencies: null,
      );

  @override
  String debugGetCreateSourceHash() => _$userLocationNotifierHash();

  @$internal
  @override
  UserLocationNotifier create() => UserLocationNotifier();

  /// {@macro riverpod.override_with_value}
  Override overrideWithValue(({double latitude, double longitude})? value) {
    return $ProviderOverride(
      origin: this,
      providerOverride:
          $SyncValueProvider<({double latitude, double longitude})?>(value),
    );
  }
}

String _$userLocationNotifierHash() =>
    r'ac6324c04e9623e064265c38f13ede599e895d2d';

abstract class _$UserLocationNotifier
    extends $Notifier<({double latitude, double longitude})?> {
  ({double latitude, double longitude})? build();
  @$mustCallSuper
  @override
  WhenComplete runBuild() {
    final ref =
        this.ref
            as $Ref<
              ({double latitude, double longitude})?,
              ({double latitude, double longitude})?
            >;
    final element =
        ref.element
            as $ClassProviderElement<
              AnyNotifier<
                ({double latitude, double longitude})?,
                ({double latitude, double longitude})?
              >,
              ({double latitude, double longitude})?,
              Object?,
              Object?
            >;
    return element.handleCreate(ref, build);
  }
}

@ProviderFor(SearchRadiusNotifier)
final searchRadiusProvider = SearchRadiusNotifierProvider._();

final class SearchRadiusNotifierProvider
    extends $NotifierProvider<SearchRadiusNotifier, double> {
  SearchRadiusNotifierProvider._()
    : super(
        from: null,
        argument: null,
        retry: null,
        name: r'searchRadiusProvider',
        isAutoDispose: true,
        dependencies: null,
        $allTransitiveDependencies: null,
      );

  @override
  String debugGetCreateSourceHash() => _$searchRadiusNotifierHash();

  @$internal
  @override
  SearchRadiusNotifier create() => SearchRadiusNotifier();

  /// {@macro riverpod.override_with_value}
  Override overrideWithValue(double value) {
    return $ProviderOverride(
      origin: this,
      providerOverride: $SyncValueProvider<double>(value),
    );
  }
}

String _$searchRadiusNotifierHash() =>
    r'0c60c5bdfd6a21a321ba359c5cae8122c63a9ab0';

abstract class _$SearchRadiusNotifier extends $Notifier<double> {
  double build();
  @$mustCallSuper
  @override
  WhenComplete runBuild() {
    final ref = this.ref as $Ref<double, double>;
    final element =
        ref.element
            as $ClassProviderElement<
              AnyNotifier<double, double>,
              double,
              Object?,
              Object?
            >;
    return element.handleCreate(ref, build);
  }
}
