import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:pharmalink/core/api/api_client.dart';
import 'package:pharmalink/core/constants/app_constants.dart';
import 'package:pharmalink/features/cart/providers/cart_providers.dart';
import 'package:pharmalink/features/orders/repositories/order_repository.dart';
import 'package:pharmalink/shared/widgets/pharma_button.dart';
import 'package:pharmalink/shared/widgets/skeleton_loader.dart';

class CheckoutScreen extends ConsumerStatefulWidget {
  const CheckoutScreen({super.key});
  @override
  ConsumerState<CheckoutScreen> createState() => _CheckoutScreenState();
}

class _CheckoutScreenState extends ConsumerState<CheckoutScreen> {
  final _address = TextEditingController();
  final _idempotencyKey =
      'mobile-order-${DateTime.now().microsecondsSinceEpoch}';
  String _fulfillmentType = 'DELIVERY';
  bool _busy = false;
  @override
  void dispose() {
    _address.dispose();
    super.dispose();
  }

  Future<void> _placeOrder() async {
    final cart = ref.read(cartProvider).value;
    if (cart == null || cart.items.isEmpty) return;
    if (_fulfillmentType == 'DELIVERY' && _address.text.trim().isEmpty) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Enter your delivery address')),
      );
      return;
    }
    final pharmacyIds = cart.items.map((e) => e.pharmacyId).toSet();
    if (pharmacyIds.length != 1) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(
          content: Text(
            'Please place separate orders for items from different pharmacies.',
          ),
        ),
      );
      return;
    }
    setState(() => _busy = true);
    try {
      final order = await ref.read(orderRepositoryProvider).create({
        'pharmacy_id': pharmacyIds.single,
        'fulfillment_type': _fulfillmentType,
        'payment_method': 'ONLINE',
        if (_fulfillmentType == 'DELIVERY')
          'delivery_address': _address.text.trim(),
        'idempotency_key': _idempotencyKey,
        'items': cart.items
            .map((e) => {'medicine_id': e.medicineId, 'quantity': e.quantity})
            .toList(),
      });
      await ref.read(cartNotifierProvider.notifier).clear();
      if (!mounted) return;
      context.push('${AppConstants.momoPaymentRoute}/${order.id}');
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context)
            .showSnackBar(SnackBar(content: Text('Could not place order: ${formatApiError(e)}')));
      }
    } finally {
      if (mounted) setState(() => _busy = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final cart = ref.watch(cartProvider);
    return Scaffold(
      appBar: AppBar(title: const Text('Checkout')),
      body: cart.when(
        data: (c) => ListView(
          padding: const EdgeInsets.all(16),
          children: [
            const Text(
              'Order summary',
              style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
            ),
            for (final i in c.items)
              ListTile(
                title: Text(i.medicineName),
                subtitle: Text('Qty ${i.quantity}'),
                trailing: Text('GHS ${(i.lineTotal / 100).toStringAsFixed(2)}'),
              ),
            const Divider(),
            const Text('Delivery fee may be added by the pharmacy.'),
            ListTile(
              title: const Text('Total'),
              trailing: Text('GHS ${(c.total / 100).toStringAsFixed(2)}'),
            ),
            const SizedBox(height: 16),
            DropdownButtonFormField<String>(
              initialValue: _fulfillmentType,
              decoration: const InputDecoration(labelText: 'Fulfillment'),
              items: const [
                DropdownMenuItem(value: 'DELIVERY', child: Text('Delivery')),
                DropdownMenuItem(value: 'PICKUP', child: Text('Pick up')),
              ],
              onChanged: _busy
                  ? null
                  : (value) {
                        setState(() => _fulfillmentType = value ?? 'DELIVERY');
                      },
            ),
            if (_fulfillmentType == 'DELIVERY') ...[
              const SizedBox(height: 12),
              TextField(
                controller: _address,
                maxLines: 3,
                decoration: const InputDecoration(
                  labelText: 'Delivery address',
                  hintText: 'Street, area, city',
                ),
              ),
            ],
            const SizedBox(height: 20),
            PharmaButton(
              label: 'Place order and continue to payment',
              isLoading: _busy,
              onPressed: _busy ? null : _placeOrder,
              style: PharmaButtonStyle.primary,
              size: PharmaButtonSize.large,
            ),
          ],
        ),
        loading: () => Padding(
          padding: EdgeInsets.all(16),
          child: SkeletonLoader.rectangular(
            height: 240,
            borderRadius: BorderRadius.circular(12),
          ),
        ),
        error: (e, _) => Center(child: Text('Could not load checkout: $e')),
      ),
    );
  }
}
