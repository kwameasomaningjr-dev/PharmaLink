import 'package:dio/dio.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:pharmalink/core/api/api_client.dart';

class AppNotification {
  const AppNotification({
    required this.id,
    required this.type,
    required this.status,
    required this.createdAt,
    required this.referenceType,
    this.referenceId,
  });
  final String id, type, status, referenceType;
  final String? referenceId;
  final DateTime createdAt;
  bool get isRead => status == 'READ';
  factory AppNotification.fromJson(Map<String, dynamic> j) => AppNotification(
    id: '${j['id']}',
    type: '${j['type'] ?? 'Update'}',
    status: '${j['read_at'] != null ? 'READ' : j['status'] ?? 'UNREAD'}',
    createdAt: DateTime.tryParse('${j['created_at'] ?? ''}') ?? DateTime.now(),
    referenceType: '${j['reference_type'] ?? ''}',
    referenceId: j['reference_id']?.toString(),
  );
}

final notificationRepositoryProvider = Provider(
  (ref) => NotificationRepository(ref.watch(dioProvider)),
);
final notificationsProvider = FutureProvider.autoDispose<List<AppNotification>>(
  (ref) => ref.watch(notificationRepositoryProvider).list(),
);

class NotificationRepository {
  NotificationRepository(this.dio);
  final Dio dio;
  Future<List<AppNotification>> list() async {
    final r = await dio.get('/notifications');
    final d = r.data['data'] as List;
    return d
        .whereType<Map>()
        .map((e) => AppNotification.fromJson(Map<String, dynamic>.from(e)))
        .toList();
  }

  Future<void> markRead(String id) async {
    await dio.patch('/notifications/$id/read');
  }
}
