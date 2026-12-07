import 'dart:convert';

import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';
import 'package:dio/dio.dart';
import '../constants/app_constants.dart';
import '../api/api_client.dart';

final authRepositoryProvider = Provider<AuthRepository>((ref) {
  return AuthRepository(
    secureStorage: const FlutterSecureStorage(),
    dio: ref.read(dioProvider),
  );
});

class AuthRepository {
  AuthRepository({
    required FlutterSecureStorage secureStorage,
    required Dio dio,
  })  : _storage = secureStorage,
        _dio = dio;

  final FlutterSecureStorage _storage;
  final Dio _dio;

  Future<void> saveTokens({
    required String accessToken,
  }) async {
    await _storage.write(key: AppConstants.accessTokenKey, value: accessToken);
  }

  Future<Map<String, dynamic>?> getTokens() async {
    final accessToken = await _storage.read(key: AppConstants.accessTokenKey);

    if (accessToken == null) {
      return null;
    }

    return {
      'accessToken': accessToken,
    };
  }

  Future<void> clearTokens() async {
    await _storage.delete(key: AppConstants.accessTokenKey);
    await _storage.delete(key: AppConstants.tokenVersionKey);
    await _storage.delete(key: AppConstants.userProfileKey);
  }

  Future<bool> hasValidTokens() async {
    final accessToken = await _storage.read(key: AppConstants.accessTokenKey);
    return accessToken != null;
  }

  Future<UserProfile?> getUserProfile() async {
    final profileJson = await _storage.read(key: AppConstants.userProfileKey);
    if (profileJson == null) return null;
    return UserProfile.fromJsonString(profileJson);
  }

  Future<void> saveUserProfile(UserProfile profile) async {
    await _storage.write(key: AppConstants.userProfileKey, value: profile.toJsonString());
  }

  Future<String?> getThemeMode() async {
    return await _storage.read(key: AppConstants.themeModeKey);
  }

  Future<void> saveThemeMode(String themeMode) async {
    await _storage.write(key: AppConstants.themeModeKey, value: themeMode);
  }

  Future<String?> getFcmToken() async {
    return await _storage.read(key: AppConstants.fcmTokenKey);
  }

  Future<void> saveFcmToken(String token) async {
    await _storage.write(key: AppConstants.fcmTokenKey, value: token);
  }

  Future<void> clearFcmToken() async {
    await _storage.delete(key: AppConstants.fcmTokenKey);
  }

  // API calls
  Future<Map<String, dynamic>> login({
    required String identifier,
    required String password,
  }) async {
    final response = await _dio.post(
      '/auth/login',
      data: {
        'identifier': identifier,
        'password': password,
      },
    );
    final body = response.data as Map<String, dynamic>;
    final payload = body['data'];
    if (payload is Map<String, dynamic>) {
      return payload;
    }
    return body;
  }

  Future<void> register({
    String? phone,
    String? email,
    required String password,
    required String firstName,
    required String lastName,
  }) async {
    final data = <String, dynamic>{
      'password': password,
      'first_name': firstName,
      'last_name': lastName,
    };
    if (phone != null) {
      data['phone'] = phone;
    }
    if (email != null) {
      data['email'] = email;
    }
    await _dio.post('/auth/register', data: data);
  }

  Future<UserProfile> fetchUserProfile() async {
    final response = await _dio.get('/auth/me');
    // Backend wraps response in { success: true, data: { user: {...}, pharmacy: ... } }
    final body = response.data as Map<String, dynamic>;
    final payload = body['data'] is Map<String, dynamic>
        ? body['data'] as Map<String, dynamic>
        : body;
    final data = payload['user'] as Map<String, dynamic>;
    return UserProfile.fromJson(data);
  }
}

class UserProfile {
  UserProfile({
    required this.id,
    required this.email,
    required this.phone,
    required this.firstName,
    required this.lastName,
    required this.role,
    this.avatarUrl,
    this.pharmacyId,
    this.createdAt,
    this.updatedAt,
  });

  final String id;
  final String email;
  final String phone;
  final String firstName;
  final String lastName;
  final String role;
  final String? avatarUrl;
  final String? pharmacyId;
  final DateTime? createdAt;
  final DateTime? updatedAt;

  factory UserProfile.fromJson(Map<String, dynamic> json) {
    return UserProfile(
      id: (json['id'] as String?) ?? '',
      email: (json['email'] as String?) ?? '',
      phone: (json['phone'] as String?) ?? '',
      firstName: (json['first_name'] as String?) ?? '',
      lastName: (json['last_name'] as String?) ?? '',
      role: (json['role'] as String?) ?? 'CUSTOMER',
      avatarUrl: json['avatar_url'] as String?,
      pharmacyId: json['pharmacy_id'] as String?,
      createdAt: json['created_at'] != null
          ? DateTime.tryParse(json['created_at'] as String)
          : null,
      updatedAt: json['updated_at'] != null
          ? DateTime.tryParse(json['updated_at'] as String)
          : null,
    );
  }

  factory UserProfile.fromJsonString(String jsonString) {
    final decoded = jsonDecode(jsonString);
    if (decoded is! Map<String, dynamic>) {
      throw const FormatException('User profile data must be a JSON object.');
    }
    return UserProfile.fromJson(decoded);
  }

  String toJsonString() {
    return jsonEncode({
      'id': id,
      'email': email,
      'phone': phone,
      'first_name': firstName,
      'last_name': lastName,
      'role': role,
      'avatar_url': avatarUrl,
      'pharmacy_id': pharmacyId,
      'created_at': createdAt?.toIso8601String(),
      'updated_at': updatedAt?.toIso8601String(),
    });
  }
}
