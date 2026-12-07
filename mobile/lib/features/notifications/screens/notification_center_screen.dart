import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:pharmalink/core/constants/app_constants.dart';
import 'package:pharmalink/features/notifications/repositories/notification_repository.dart';
import 'package:pharmalink/shared/widgets/skeleton_loader.dart';

class NotificationCenterScreen extends ConsumerWidget {
  const NotificationCenterScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final state = ref.watch(notificationsProvider);
    return Scaffold(
      appBar: AppBar(title: const Text('Notifications')),
      body: state.when(
        data: (items) {
          final groups = <String, List<AppNotification>>{};
          for (final item in items) {
            final date = DateTime(
              item.createdAt.year,
              item.createdAt.month,
              item.createdAt.day,
            );
            final today = DateTime.now();
            final key = date == DateTime(today.year, today.month, today.day)
                ? 'Today'
                : '${date.day}/${date.month}/${date.year}';
            (groups[key] ??= []).add(item);
          }
          return RefreshIndicator(
            onRefresh: () =>
                ref.refresh(notificationsProvider.future).then<void>((_) {}),
            child: items.isEmpty
                ? ListView(
                    children: const [
                      SizedBox(height: 160),
                      Center(child: Text('You’re all caught up')),
                    ],
                  )
                : ListView(
                    children: [
                      for (final group in groups.entries) ...[
                        Padding(
                          padding: const EdgeInsets.fromLTRB(16, 16, 16, 4),
                          child: Text(
                            group.key,
                            style: Theme.of(context).textTheme.titleSmall,
                          ),
                        ),
                        for (final item in group.value)
                          ListTile(
                            leading: Icon(
                              item.isRead
                                  ? Icons.notifications_none
                                  : Icons.notifications_active,
                            ),
                            title: Text(item.type.replaceAll('_', ' ')),
                            subtitle: Text(
                              '${item.createdAt.hour.toString().padLeft(2, '0')}:${item.createdAt.minute.toString().padLeft(2, '0')}',
                            ),
                            onTap: () async {
                              if (!item.isRead) {
                                await ref
                                    .read(notificationRepositoryProvider)
                                    .markRead(item.id);
                                ref.invalidate(notificationsProvider);
                              }
                              if (item.referenceId != null && context.mounted) {
                                if (item.referenceType.toLowerCase().contains(
                                  'order',
                                )) {
                                  context.push(
                                    '${AppConstants.orderDetailRoute}/${item.referenceId}',
                                  );
                                } else if (item.referenceType
                                    .toLowerCase()
                                    .contains('prescription')) {
                                  context.push(AppConstants.prescriptionsRoute);
                                }
                              }
                            },
                          ),
                      ],
                    ],
                  ),
          );
        },
        loading: () => ListView.builder(
          itemCount: 6,
          itemBuilder: (_, _) => Padding(
            padding: EdgeInsets.all(12),
            child: SkeletonLoader.rectangular(
              height: 64,
              borderRadius: BorderRadius.circular(12),
            ),
          ),
        ),
        error: (error, _) =>
            Center(child: Text('Could not load notifications. $error')),
      ),
    );
  }
}
