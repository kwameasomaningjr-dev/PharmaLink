// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'medicine_providers.dart';

// **************************************************************************
// RiverpodGenerator
// **************************************************************************

// GENERATED CODE - DO NOT MODIFY BY HAND
// ignore_for_file: type=lint, type=warning

@ProviderFor(MedicineSearchNotifier)
final medicineSearchProvider = MedicineSearchNotifierProvider._();

final class MedicineSearchNotifierProvider
    extends
        $NotifierProvider<MedicineSearchNotifier, AsyncValue<SearchResponse>> {
  MedicineSearchNotifierProvider._()
    : super(
        from: null,
        argument: null,
        retry: null,
        name: r'medicineSearchProvider',
        isAutoDispose: true,
        dependencies: null,
        $allTransitiveDependencies: null,
      );

  @override
  String debugGetCreateSourceHash() => _$medicineSearchNotifierHash();

  @$internal
  @override
  MedicineSearchNotifier create() => MedicineSearchNotifier();

  /// {@macro riverpod.override_with_value}
  Override overrideWithValue(AsyncValue<SearchResponse> value) {
    return $ProviderOverride(
      origin: this,
      providerOverride: $SyncValueProvider<AsyncValue<SearchResponse>>(value),
    );
  }
}

String _$medicineSearchNotifierHash() =>
    r'16e9cc87941a5f782ebda4e6edf711c6f4fb760f';

abstract class _$MedicineSearchNotifier
    extends $Notifier<AsyncValue<SearchResponse>> {
  AsyncValue<SearchResponse> build();
  @$mustCallSuper
  @override
  WhenComplete runBuild() {
    final ref =
        this.ref
            as $Ref<AsyncValue<SearchResponse>, AsyncValue<SearchResponse>>;
    final element =
        ref.element
            as $ClassProviderElement<
              AnyNotifier<
                AsyncValue<SearchResponse>,
                AsyncValue<SearchResponse>
              >,
              AsyncValue<SearchResponse>,
              Object?,
              Object?
            >;
    return element.handleCreate(ref, build);
  }
}

@ProviderFor(SearchParamsNotifier)
final searchParamsProvider = SearchParamsNotifierProvider._();

final class SearchParamsNotifierProvider
    extends $NotifierProvider<SearchParamsNotifier, SearchParams> {
  SearchParamsNotifierProvider._()
    : super(
        from: null,
        argument: null,
        retry: null,
        name: r'searchParamsProvider',
        isAutoDispose: true,
        dependencies: null,
        $allTransitiveDependencies: null,
      );

  @override
  String debugGetCreateSourceHash() => _$searchParamsNotifierHash();

  @$internal
  @override
  SearchParamsNotifier create() => SearchParamsNotifier();

  /// {@macro riverpod.override_with_value}
  Override overrideWithValue(SearchParams value) {
    return $ProviderOverride(
      origin: this,
      providerOverride: $SyncValueProvider<SearchParams>(value),
    );
  }
}

String _$searchParamsNotifierHash() =>
    r'421737e41711d6af7545489ab0bafc375c415526';

abstract class _$SearchParamsNotifier extends $Notifier<SearchParams> {
  SearchParams build();
  @$mustCallSuper
  @override
  WhenComplete runBuild() {
    final ref = this.ref as $Ref<SearchParams, SearchParams>;
    final element =
        ref.element
            as $ClassProviderElement<
              AnyNotifier<SearchParams, SearchParams>,
              SearchParams,
              Object?,
              Object?
            >;
    return element.handleCreate(ref, build);
  }
}

@ProviderFor(SelectedMedicineNotifier)
final selectedMedicineProvider = SelectedMedicineNotifierProvider._();

final class SelectedMedicineNotifierProvider
    extends $NotifierProvider<SelectedMedicineNotifier, Medicine?> {
  SelectedMedicineNotifierProvider._()
    : super(
        from: null,
        argument: null,
        retry: null,
        name: r'selectedMedicineProvider',
        isAutoDispose: true,
        dependencies: null,
        $allTransitiveDependencies: null,
      );

  @override
  String debugGetCreateSourceHash() => _$selectedMedicineNotifierHash();

  @$internal
  @override
  SelectedMedicineNotifier create() => SelectedMedicineNotifier();

  /// {@macro riverpod.override_with_value}
  Override overrideWithValue(Medicine? value) {
    return $ProviderOverride(
      origin: this,
      providerOverride: $SyncValueProvider<Medicine?>(value),
    );
  }
}

String _$selectedMedicineNotifierHash() =>
    r'52fb0fa53d484916a33d2dad8ff3f008848a4f67';

abstract class _$SelectedMedicineNotifier extends $Notifier<Medicine?> {
  Medicine? build();
  @$mustCallSuper
  @override
  WhenComplete runBuild() {
    final ref = this.ref as $Ref<Medicine?, Medicine?>;
    final element =
        ref.element
            as $ClassProviderElement<
              AnyNotifier<Medicine?, Medicine?>,
              Medicine?,
              Object?,
              Object?
            >;
    return element.handleCreate(ref, build);
  }
}

@ProviderFor(MedicineDetailNotifier)
final medicineDetailProvider = MedicineDetailNotifierFamily._();

final class MedicineDetailNotifierProvider
    extends $NotifierProvider<MedicineDetailNotifier, AsyncValue<Medicine>> {
  MedicineDetailNotifierProvider._({
    required MedicineDetailNotifierFamily super.from,
    required String super.argument,
  }) : super(
         retry: null,
         name: r'medicineDetailProvider',
         isAutoDispose: true,
         dependencies: null,
         $allTransitiveDependencies: null,
       );

  @override
  String debugGetCreateSourceHash() => _$medicineDetailNotifierHash();

  @override
  String toString() {
    return r'medicineDetailProvider'
        ''
        '($argument)';
  }

  @$internal
  @override
  MedicineDetailNotifier create() => MedicineDetailNotifier();

  /// {@macro riverpod.override_with_value}
  Override overrideWithValue(AsyncValue<Medicine> value) {
    return $ProviderOverride(
      origin: this,
      providerOverride: $SyncValueProvider<AsyncValue<Medicine>>(value),
    );
  }

  @override
  bool operator ==(Object other) {
    return other is MedicineDetailNotifierProvider &&
        other.argument == argument;
  }

  @override
  int get hashCode {
    return argument.hashCode;
  }
}

String _$medicineDetailNotifierHash() =>
    r'7d0a8de2ef89db04dfd7393d9eb9568e1fa00c68';

final class MedicineDetailNotifierFamily extends $Family
    with
        $ClassFamilyOverride<
          MedicineDetailNotifier,
          AsyncValue<Medicine>,
          AsyncValue<Medicine>,
          AsyncValue<Medicine>,
          String
        > {
  MedicineDetailNotifierFamily._()
    : super(
        retry: null,
        name: r'medicineDetailProvider',
        dependencies: null,
        $allTransitiveDependencies: null,
        isAutoDispose: true,
      );

  MedicineDetailNotifierProvider call(String medicineId) =>
      MedicineDetailNotifierProvider._(argument: medicineId, from: this);

  @override
  String toString() => r'medicineDetailProvider';
}

abstract class _$MedicineDetailNotifier
    extends $Notifier<AsyncValue<Medicine>> {
  late final _$args = ref.$arg as String;
  String get medicineId => _$args;

  AsyncValue<Medicine> build(String medicineId);
  @$mustCallSuper
  @override
  WhenComplete runBuild() {
    final ref = this.ref as $Ref<AsyncValue<Medicine>, AsyncValue<Medicine>>;
    final element =
        ref.element
            as $ClassProviderElement<
              AnyNotifier<AsyncValue<Medicine>, AsyncValue<Medicine>>,
              AsyncValue<Medicine>,
              Object?,
              Object?
            >;
    return element.handleCreate(ref, () => build(_$args));
  }
}
