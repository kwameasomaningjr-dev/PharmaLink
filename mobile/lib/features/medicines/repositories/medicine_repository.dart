import 'package:dio/dio.dart';
import 'package:pharmalink/core/api/api_client.dart';
import 'package:pharmalink/features/medicines/models/medicine_model.dart';
import 'package:riverpod_annotation/riverpod_annotation.dart';

part 'medicine_repository.g.dart';

@riverpod
MedicineRepository medicineRepository(Ref ref) {
  final dio = ref.watch(dioProvider);
  return MedicineRepository(dio);
}

class MedicineRepository {
  final Dio _dio;

  MedicineRepository(this._dio);

  Future<SearchResponse> searchMedicines(SearchParams params) async {
    final queryParams = params.toQueryParameters();
    final response = await _dio.get('/medicines/search', queryParameters: queryParams);

    if (response.statusCode == 200) {
      final data = response.data;
      final results = (data['data'] as List)
          .map((item) => SearchResultItem.fromJson(item as Map<String, dynamic>))
          .toList();
      return SearchResponse(
        results: results,
        total: data['meta']?['total'] ?? results.length,
      );
    }

    throw Exception('Failed to search medicines: ${response.statusCode}');
  }

  Future<Medicine> getMedicineById(String id) async {
    final response = await _dio.get('/medicines/$id');

    if (response.statusCode == 200) {
      return Medicine.fromJson(response.data['data'] as Map<String, dynamic>);
    }

    throw Exception('Failed to get medicine: ${response.statusCode}');
  }

  Future<List<Medicine>> listMedicines({int limit = 100}) async {
    final response = await _dio.get('/medicines', queryParameters: {'limit': limit});

    if (response.statusCode == 200) {
      return (response.data['data'] as List)
          .map((item) => Medicine.fromJson(item as Map<String, dynamic>))
          .toList();
    }

    throw Exception('Failed to list medicines: ${response.statusCode}');
  }
}
