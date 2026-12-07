import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:pharmalink/features/payments/repositories/payment_repository.dart';

final paymentStatusProvider = FutureProvider.autoDispose
    .family<Map<String, dynamic>, String>(
      (ref, paymentId) =>
          ref.watch(paymentRepositoryProvider).status(paymentId),
    );
