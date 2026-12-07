import 'package:pharmalink/features/pharmacies/models/pharmacy_availability_model.dart';
import 'package:pharmalink/features/pharmacies/repositories/pharmacy_repository.dart';
import 'package:riverpod_annotation/riverpod_annotation.dart';

part 'pharmacy_providers.g.dart';

@riverpod
class PharmacyAvailabilityNotifier extends _$PharmacyAvailabilityNotifier {
  @override
  AsyncValue<List<PharmacyAvailability>> build() {
    return const AsyncValue.loading();
  }

  Future<void> load(String medicineId, {double? latitude, double? longitude, double radiusKm = 10.0}) async {
    state = const AsyncValue.loading();
    state = await AsyncValue.guard(
          () => ref.read(pharmacyRepositoryProvider).getPharmaciesForMedicine(
        medicineId,
        latitude: latitude,
        longitude: longitude,
        radiusKm: radiusKm,
      ),
    );
  }
}

@riverpod
class UserLocationNotifier extends _$UserLocationNotifier {
  @override
  ({double latitude, double longitude})? build() {
    return null;
  }

  void updateLocation(double latitude, double longitude) {
    state = (latitude: latitude, longitude: longitude);
  }

  void clearLocation() {
    state = null;
  }
}

@riverpod
class SearchRadiusNotifier extends _$SearchRadiusNotifier {
  @override
  double build() {
    return 10.0;
  }

  void updateRadius(double radius) {
    state = radius;
  }
}