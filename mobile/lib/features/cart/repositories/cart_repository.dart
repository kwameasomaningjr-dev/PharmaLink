import 'package:dio/dio.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:pharmalink/core/api/api_client.dart';
import 'package:pharmalink/features/cart/models/cart_model.dart';

final cartRepositoryProvider = Provider(
  (ref) => CartRepository(ref.watch(dioProvider)),
);

class CartRepository {
  CartRepository(this._dio);
  final Dio _dio;
  Future<Cart> getCart() async {
    final r = await _dio.get('/cart');
    final rows = (r.data['data'] as List? ?? const []);
    final items = rows
        .whereType<Map>()
        .map((e) => CartItem.fromJson(Map<String, dynamic>.from(e)))
        .toList();
    final total = items.fold<int>(0, (sum, i) => sum + i.lineTotal);
    return Cart(items: items, subtotal: total, total: total);
  }

  Future<Cart> addToCart(AddToCartRequest request) async {
    await _dio.post('/cart', data: request.toJson());
    return getCart();
  }

  Future<Cart> updateCartItem(String id, UpdateCartItemRequest request) async {
    if (request.quantity <= 0) {
      return removeFromCart(id);
    }
    await _dio.patch('/cart/$id', data: request.toJson());
    return getCart();
  }

  Future<Cart> removeFromCart(String id) async {
    await _dio.delete('/cart/$id');
    return getCart();
  }

  Future<void> clearCart() async {
    await _dio.delete('/cart');
  }
}
