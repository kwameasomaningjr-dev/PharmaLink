import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:pharmalink/core/api/api_client.dart';
import 'package:pharmalink/core/constants/app_constants.dart';
import 'package:pharmalink/features/cart/models/cart_model.dart';
import 'package:pharmalink/features/cart/providers/cart_providers.dart';
import 'package:pharmalink/features/cart/repositories/cart_repository.dart';
import 'package:pharmalink/features/orders/repositories/order_repository.dart';
import 'package:pharmalink/shared/widgets/skeleton_loader.dart';

class OrderDetailScreen extends ConsumerWidget {
  const OrderDetailScreen({super.key, required this.orderId});
  final String orderId;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final state = ref.watch(orderProvider(orderId));
    return Scaffold(
      appBar: AppBar(title: const Text('Order details')),
      body: state.when(
        data: (order) => RefreshIndicator(
          onRefresh: () =>
              ref.refresh(orderProvider(orderId).future).then<void>((_) {}),
          child: ListView(
            padding: const EdgeInsets.all(16),
            children: [
              Text(order.number, style: Theme.of(context).textTheme.titleLarge),
              const SizedBox(height: 8),
              Chip(label: Text(order.status)),
              const SizedBox(height: 16),
              const Text(
                'Order progress',
                style: TextStyle(fontWeight: FontWeight.bold),
              ),
              for (final status in [
                'PENDING',
                'ACCEPTED',
                'PROCESSING',
                'READY',
                'OUT_FOR_DELIVERY',
                'COMPLETED',
              ])
                ListTile(
                  leading: Icon(
                    order.status == status
                        ? Icons.radio_button_checked
                        : Icons.radio_button_unchecked,
                  ),
                  title: Text(status.replaceAll('_', ' ')),
                ),
              const Divider(),
              for (final item in order.items)
                ListTile(
                  title: Text(item.name),
                  subtitle: Text(
                    'Qty ${item.quantity} × GHS ${(item.unitPrice / 100).toStringAsFixed(2)}',
                  ),
                  trailing: Text(
                    'GHS ${(item.total / 100).toStringAsFixed(2)}',
                  ),
                ),
              const SizedBox(height: 12),
              Text('Total  GHS ${(order.totalMinor / 100).toStringAsFixed(2)}'),
              const SizedBox(height: 20),
              if (order.status == 'PENDING' || order.status == 'ACCEPTED') ...[
                OutlinedButton.icon(
                  onPressed: () => context.push(AppConstants.prescriptionsRoute),
                  icon: const Icon(Icons.upload_file_outlined),
                  label: const Text('Upload Prescription'),
                ),
                const SizedBox(height: 10),
              ],
              if (order.status == 'PENDING') ...[
                OutlinedButton(
                  onPressed: () async {
                    final confirm = await showDialog<bool>(
                      context: context,
                      builder: (ctx) => AlertDialog(
                        title: const Text('Cancel Order?'),
                        content: const Text(
                          'Are you sure you want to cancel this pending order?',
                        ),
                        actions: [
                          TextButton(
                            onPressed: () => Navigator.of(ctx).pop(false),
                            child: const Text('Keep Order'),
                          ),
                          TextButton(
                            onPressed: () => Navigator.of(ctx).pop(true),
                            child: const Text('Cancel Order'),
                          ),
                        ],
                      ),
                    );
                    if (confirm != true) return;
                    try {
                      await ref.read(orderRepositoryProvider).cancel(order.id);
                      ref.invalidate(orderProvider(orderId));
                      ref.invalidate(ordersProvider);
                      if (context.mounted) {
                        ScaffoldMessenger.of(context).showSnackBar(
                          const SnackBar(content: Text('Order cancelled.')),
                        );
                      }
                    } catch (error) {
                      if (context.mounted) {
                        ScaffoldMessenger.of(context).showSnackBar(
                          SnackBar(content: Text('Could not cancel order: $error')),
                        );
                      }
                    }
                  },
                  child: const Text('Cancel Order'),
                ),
                const SizedBox(height: 10),
              ],
              if (order.pharmacyId.isNotEmpty && order.items.isNotEmpty)
                OutlinedButton(
                  onPressed: () async {
                    try {
                      for (final item in order.items) {
                        await ref
                            .read(cartRepositoryProvider)
                            .addToCart(
                              AddToCartRequest(
                                medicineId: item.medicineId,
                                pharmacyId: order.pharmacyId,
                                quantity: item.quantity,
                              ),
                            );
                      }
                      ref.invalidate(cartNotifierProvider);
                      if (context.mounted) context.push(AppConstants.cartRoute);
                    } catch (error) {
                      if (context.mounted) {
                        ScaffoldMessenger.of(context).showSnackBar(
                          SnackBar(content: Text('Could not reorder: ${formatApiError(error)}')),
                        );
                      }
                    }
                  },
                  child: const Text('Reorder'),
                ),
            ],
          ),
        ),
        loading: () => Padding(
          padding: EdgeInsets.all(16),
          child: SkeletonLoader.rectangular(
            height: 180,
            borderRadius: BorderRadius.circular(12),
          ),
        ),
        error: (error, _) =>
            Center(child: Text('Could not load order. ${formatApiError(error)}')),
      ),
    );
  }
}
