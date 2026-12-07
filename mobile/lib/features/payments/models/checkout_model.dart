import 'package:pharmalink/features/cart/models/cart_model.dart';

class CheckoutData {
  final Cart cart;
  final double subtotal;
  final double total;
  final List<CartItem> items;
  final String shippingAddress;

  CheckoutData({
    required this.cart,
    required this.subtotal,
    required this.total,
    required this.items,
    required this.shippingAddress,
  });
}
