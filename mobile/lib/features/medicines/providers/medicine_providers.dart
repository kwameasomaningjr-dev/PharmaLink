import 'package:pharmalink/features/medicines/models/medicine_model.dart';
import 'package:pharmalink/features/medicines/repositories/medicine_repository.dart';
import 'package:riverpod_annotation/riverpod_annotation.dart';

part 'medicine_providers.g.dart';

@riverpod
class MedicineSearchNotifier extends _$MedicineSearchNotifier {
  @override
  AsyncValue<SearchResponse> build() {
    return const AsyncValue.data(SearchResponse(results: [], total: 0));
  }

  Future<void> search(SearchParams params) async {
    state = const AsyncValue.loading();
    state = await AsyncValue.guard(() => ref.read(medicineRepositoryProvider).searchMedicines(params));
  }

  Future<void> loadMore(SearchParams params) async {
    if (state case AsyncData(:final value)) {
      if (value.results.length >= value.total) return;

      final nextPage = (params.page ?? 1) + 1;
      final nextParams = params.copyWith(page: nextPage);

      try {
        final nextResponse = await ref.read(medicineRepositoryProvider).searchMedicines(nextParams);
        state = AsyncValue.data(
          SearchResponse(
            results: [...value.results, ...nextResponse.results],
            total: nextResponse.total,
          ),
        );
      } catch (e, st) {
        state = AsyncValue.error(e, st);
      }
    }
  }

  void clear() {
    state = const AsyncValue.data(SearchResponse(results: [], total: 0));
  }
}

@riverpod
class SearchParamsNotifier extends _$SearchParamsNotifier {
  @override
  SearchParams build() {
    return const SearchParams(page: 1, limit: 20);
  }

  void updateQuery(String? q) {
    state = state.copyWith(q: q, page: 1);
  }

  void updateLocation(double? latitude, double? longitude) {
    state = state.copyWith(latitude: latitude, longitude: longitude, page: 1);
  }

  void updateRadius(double? radiusKm) {
    state = state.copyWith(radiusKm: radiusKm, page: 1);
  }

  void updateFulfillmentType(String? fulfillmentType) {
    state = state.copyWith(fulfillmentType: fulfillmentType, page: 1);
  }

  void nextPage() {
    state = state.copyWith(page: (state.page ?? 1) + 1);
  }

  void reset() {
    state = const SearchParams(page: 1, limit: 20);
  }
}

@riverpod
class SelectedMedicineNotifier extends _$SelectedMedicineNotifier {
  @override
  Medicine? build() => null;

  void select(Medicine medicine) {
    state = medicine;
  }

  void clear() {
    state = null;
  }
}

@riverpod
class MedicineDetailNotifier extends _$MedicineDetailNotifier {
  @override
  AsyncValue<Medicine> build(String medicineId) {
    Future.microtask(load);
    return const AsyncValue.loading();
  }

  Future<void> load() async {
    if (!ref.mounted) return;
    state = const AsyncValue.loading();
    final next = await AsyncValue.guard(
      () => ref.read(medicineRepositoryProvider).getMedicineById(medicineId),
    );
    if (!ref.mounted) return;
    state = next;
  }
}