import 'package:flutter_test/flutter_test.dart';
import 'package:pharmalink/core/auth/auth_repository.dart';

void main() {
  group('UserProfile JSON persistence', () {
    final profile = UserProfile(
      id: 'user-1',
      email: 'ama@example.com',
      phone: '+233241234567',
      firstName: 'Ama',
      lastName: 'Mensah',
      role: 'customer',
      avatarUrl: 'https://example.com/avatar.png',
      pharmacyId: null,
      createdAt: DateTime.utc(2026, 1, 2),
      updatedAt: DateTime.utc(2026, 1, 3),
    );

    test('round-trips every profile field', () {
      final restored = UserProfile.fromJsonString(profile.toJsonString());

      expect(restored.id, profile.id);
      expect(restored.email, profile.email);
      expect(restored.phone, profile.phone);
      expect(restored.firstName, profile.firstName);
      expect(restored.lastName, profile.lastName);
      expect(restored.role, profile.role);
      expect(restored.avatarUrl, profile.avatarUrl);
      expect(restored.pharmacyId, profile.pharmacyId);
      expect(restored.createdAt, profile.createdAt);
      expect(restored.updatedAt, profile.updatedAt);
    });

    test('rejects persisted JSON that is not an object', () {
      expect(
        () => UserProfile.fromJsonString('[]'),
        throwsFormatException,
      );
    });
  });
}
