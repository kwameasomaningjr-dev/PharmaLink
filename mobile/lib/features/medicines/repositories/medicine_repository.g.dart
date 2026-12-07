// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'medicine_repository.dart';

// **************************************************************************
// RiverpodGenerator
// **************************************************************************

// GENERATED CODE - DO NOT MODIFY BY HAND
// ignore_for_file: type=lint, type=warning

@ProviderFor(medicineRepository)
final medicineRepositoryProvider = MedicineRepositoryProvider._();

final class MedicineRepositoryProvider
    extends
        $FunctionalProvider<
          MedicineRepository,
          MedicineRepository,
          MedicineRepository
        >
    with $Provider<MedicineRepository> {
  MedicineRepositoryProvider._()
    : super(
        from: null,
        argument: null,
        retry: null,
        name: r'medicineRepositoryProvider',
        isAutoDispose: true,
        dependencies: null,
        $allTransitiveDependencies: null,
      );

  @override
  String debugGetCreateSourceHash() => _$medicineRepositoryHash();

  @$internal
  @override
  $ProviderElement<MedicineRepository> $createElement(
    $ProviderPointer pointer,
  ) => $ProviderElement(pointer);

  @override
  MedicineRepository create(Ref ref) {
    return medicineRepository(ref);
  }

  /// {@macro riverpod.override_with_value}
  Override overrideWithValue(MedicineRepository value) {
    return $ProviderOverride(
      origin: this,
      providerOverride: $SyncValueProvider<MedicineRepository>(value),
    );
  }
}

String _$medicineRepositoryHash() =>
    r'46a9825cefa49d7a94b13aa08f8cace8a1fe4c42';
