import 'package:dio/dio.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:pharmalink/core/api/api_client.dart';

import '../models/order_model.dart';

final orderRepositoryProvider = Provider(
  (ref) => OrderRepository(ref.watch(dioProvider)),
);
final ordersProvider = FutureProvider.autoDispose<List<OrderSummary>>(
  (ref) => ref.watch(orderRepositoryProvider).list(),
);
final orderProvider = FutureProvider.autoDispose.family<OrderSummary, String>(
  (ref, id) => ref.watch(orderRepositoryProvider).get(id),
);

class OrderRepository {
  OrderRepository(this.dio);
  final Dio dio;
  Future<List<OrderSummary>> list() async {
    final r = await dio.get('/orders');
    final d = r.data['data'] as List;
    return d
        .whereType<Map>()
        .map((e) => OrderSummary.fromJson(Map<String, dynamic>.from(e)))
        .toList();
  }

  Future<OrderSummary> get(String id) async {
    final r = await dio.get('/orders/$id');
    return OrderSummary.fromJson(
      Map<String, dynamic>.from(r.data['data'] as Map),
    );
  }

  Future<OrderSummary> create(Map<String, dynamic> data) async {
    final r = await dio.post('/orders', data: data);
    return OrderSummary.fromJson(
      Map<String, dynamic>.from(r.data['data'] as Map),
    );
  }

  Future<OrderSummary> cancel(String id) async {
    final r = await dio.post('/orders/$id/cancel');
    return OrderSummary.fromJson(
      Map<String, dynamic>.from(r.data['data'] as Map),
    );
  }
}
