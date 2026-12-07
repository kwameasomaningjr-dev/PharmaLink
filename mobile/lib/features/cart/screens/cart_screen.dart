import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:pharmalink/core/api/api_client.dart';
import 'package:pharmalink/core/constants/app_constants.dart';
import 'package:pharmalink/features/cart/models/cart_model.dart';
import 'package:pharmalink/features/cart/providers/cart_providers.dart';
import 'package:pharmalink/shared/widgets/pharma_button.dart';
import 'package:pharmalink/shared/widgets/skeleton_loader.dart';

class CartScreen extends ConsumerWidget {
  const CartScreen({super.key});
  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final cart = ref.watch(cartProvider);
    return Scaffold(
      appBar: AppBar(title: const Text('Cart')),
      body: cart.when(
        data: (c) => c.items.isEmpty
            ? const Center(child: Text('Your cart is empty'))
            : ListView(
                padding: const EdgeInsets.all(16),
                children: [
                  for (final item in c.items)
                    _CartRow(
                      item: item,
                      onQuantity: (q) => ref
                          .read(cartNotifierProvider.notifier)
                          .updateQuantity(item.id, q),
                    ),
                  Card(
                    child: Padding(
                      padding: const EdgeInsets.all(16),
                      child: Column(
                        children: [
                          _row('Subtotal', c.subtotal),
                          _row('Delivery fee', c.deliveryFee),
                          _row('Total', c.total, bold: true),
                        ],
                      ),
                    ),
                  ),
                  const SizedBox(height: 20),
                  PharmaButton(
                    label: 'Proceed to Checkout',
                    onPressed: () => context.push(AppConstants.checkoutRoute),
                    style: PharmaButtonStyle.primary,
                    size: PharmaButtonSize.large,
                  ),
                ],
              ),
        loading: () => ListView.builder(
          itemCount: 5,
          itemBuilder: (_, _) => Padding(
            padding: EdgeInsets.all(12),
            child: SkeletonLoader.rectangular(
              height: 90,
              borderRadius: BorderRadius.circular(12),
            ),
          ),
        ),
        error: (e, _) => Center(child: Text('Could not load cart: ${formatApiError(e)}')),
      ),
    );
  }
}

Widget _row(String label, int amount, {bool bold = false}) => Padding(
  padding: const EdgeInsets.symmetric(vertical: 4),
  child: Row(
    mainAxisAlignment: MainAxisAlignment.spaceBetween,
    children: [
      Text(label, style: TextStyle(fontWeight: bold ? FontWeight.bold : null)),
      Text(
        'GHS ${(amount / 100).toStringAsFixed(2)}',
        style: TextStyle(fontWeight: bold ? FontWeight.bold : null),
      ),
    ],
  ),
);

class _CartRow extends StatelessWidget {
  const _CartRow({required this.item, required this.onQuantity});
  final CartItem item;
  final ValueChanged<int> onQuantity;
  @override
  Widget build(BuildContext context) => Card(
    child: ListTile(
      title: Text(item.medicineName),
      subtitle: Text('GHS ${(item.unitPrice / 100).toStringAsFixed(2)} each'),
      trailing: SizedBox(
        width: 132,
        child: Row(
          mainAxisAlignment: MainAxisAlignment.end,
          children: [
            IconButton(
              tooltip: 'Decrease quantity',
              onPressed: () => onQuantity(item.quantity - 1),
              icon: const Icon(Icons.remove),
            ),
            Text('${item.quantity}'),
            IconButton(
              tooltip: 'Increase quantity',
              onPressed: () => onQuantity(item.quantity + 1),
              icon: const Icon(Icons.add),
            ),
          ],
        ),
      ),
    ),
  );
}
