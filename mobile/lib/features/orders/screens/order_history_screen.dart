import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:pharmalink/core/constants/app_constants.dart';
import 'package:pharmalink/features/orders/repositories/order_repository.dart';
import 'package:pharmalink/shared/widgets/skeleton_loader.dart';

class OrderHistoryScreen extends ConsumerWidget {
  const OrderHistoryScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final state = ref.watch(ordersProvider);
    return Scaffold(
      appBar: AppBar(
        title: const Text('My orders'),
        actions: [
          IconButton(
            icon: const Icon(Icons.notifications_outlined),
            tooltip: 'Notifications',
            onPressed: () => context.push(AppConstants.notificationsRoute),
          ),
          IconButton(
            icon: const Icon(Icons.settings_outlined),
            tooltip: 'Account & Legal Settings',
            onPressed: () => context.push(AppConstants.settingsRoute),
          ),
        ],
      ),
      body: state.when(
        data: (orders) => RefreshIndicator(
          onRefresh: () => ref.refresh(ordersProvider.future).then<void>((_) {}),
          child: orders.isEmpty
              ? ListView(
                  children: const [
                    SizedBox(height: 160),
                    Center(child: Text('No orders yet')),
                  ],
                )
              : ListView.builder(
                  itemCount: orders.length,
                  itemBuilder: (context, index) {
                    final order = orders[index];
                    return ListTile(
                      title: Text(order.number),
                      subtitle: Text('${order.pharmacyName} · ${order.status}'),
                      trailing: Text(
                        'GHS ${(order.totalMinor / 100).toStringAsFixed(2)}',
                      ),
                      onTap: () => context.push(
                        '${AppConstants.orderDetailRoute}/${order.id}',
                      ),
                    );
                  },
                ),
        ),
        loading: () => ListView.builder(
          itemCount: 5,
          itemBuilder: (_, _) => Padding(
            padding: EdgeInsets.all(12),
            child: SkeletonLoader.rectangular(
              height: 72,
              borderRadius: BorderRadius.circular(12),
            ),
          ),
        ),
        error: (error, _) =>
            Center(child: Text('Could not load orders. $error')),
      ),
    );
  }
}
