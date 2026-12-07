import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:pharmalink/features/cart/models/cart_model.dart';
import 'package:pharmalink/features/cart/repositories/cart_repository.dart';

final cartNotifierProvider = AsyncNotifierProvider<CartNotifier, Cart>(
  CartNotifier.new,
);

class CartNotifier extends AsyncNotifier<Cart> {
  @override
  Future<Cart> build() => ref.read(cartRepositoryProvider).getCart();
  Future<void> updateQuantity(String id, int quantity) async {
    state = const AsyncLoading();
    state = await AsyncValue.guard(
      () => ref
          .read(cartRepositoryProvider)
          .updateCartItem(id, UpdateCartItemRequest(quantity: quantity)),
    );
  }

  Future<void> addToCart(AddToCartRequest request) async {
    state = const AsyncLoading();
    state = await AsyncValue.guard(
      () => ref.read(cartRepositoryProvider).addToCart(request),
    );
  }

  Future<void> removeItem(String id) async {
    state = const AsyncLoading();
    state = await AsyncValue.guard(
      () => ref.read(cartRepositoryProvider).removeFromCart(id),
    );
  }

  Future<void> clear() async {
    await ref.read(cartRepositoryProvider).clearCart();
    state = const AsyncData(Cart(items: [], subtotal: 0, total: 0));
  }

  void refresh() => ref.invalidateSelf();
}

final cartProvider = Provider<AsyncValue<Cart>>(
  (ref) => ref.watch(cartNotifierProvider),
);
