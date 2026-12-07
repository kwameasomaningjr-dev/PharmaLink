import 'package:flutter/material.dart' show ThemeMode;
import 'package:riverpod/legacy.dart' show StateNotifier, StateNotifierProvider;
import 'package:freezed_annotation/freezed_annotation.dart';
import 'package:riverpod_annotation/riverpod_annotation.dart';
import '../api/api_client.dart';
import 'auth_repository.dart';

part 'auth_provider.freezed.dart';
part 'auth_provider.g.dart';

@freezed
sealed class AuthState with _$AuthState {
  const factory AuthState.unauthenticated() = _Unauthenticated;
  const factory AuthState.authenticated({
    required String accessToken,
    required UserProfile profile,
  }) = _Authenticated;
  const factory AuthState.loading() = _Loading;
  const factory AuthState.error(String message) = _Error;
}

@Riverpod(keepAlive: true)
class AuthStateNotifier extends _$AuthStateNotifier {
  @override
  AuthState build() {
    _initializeAuth();
    return const AuthState.loading();
  }

  Future<void> _initializeAuth() async {
    try {
      final authRepo = ref.read(authRepositoryProvider);
      final hasTokens = await authRepo.hasValidTokens();

      if (hasTokens) {
        final tokens = await authRepo.getTokens();
        if (tokens != null) {
          final profile = await authRepo.getUserProfile();
          if (profile != null) {
            state = AuthState.authenticated(
              accessToken: tokens['accessToken']!,
              profile: profile,
            );
            return;
          }
          await authRepo.clearTokens();
        }
      }
    } catch (_) {
      // Fall back to unauthenticated if secure storage is unavailable or corrupted.
    }
    state = const AuthState.unauthenticated();
  }

  Future<bool> login({
    required String identifier,
    required String password,
  }) async {
    state = const AuthState.loading();
    try {
      final authRepo = ref.read(authRepositoryProvider);
      final response = await authRepo.login(identifier: identifier, password: password);

      final token = response['token'] as String?;
      if (token == null || token.isEmpty) {
        state = const AuthState.error('Sign in failed: missing authentication token.');
        return false;
      }

      await authRepo.saveTokens(accessToken: token);

      final userJson = response['user'];
      final UserProfile profile = userJson is Map<String, dynamic>
          ? UserProfile.fromJson(userJson)
          : await authRepo.fetchUserProfile();
      await authRepo.saveUserProfile(profile);

      state = AuthState.authenticated(
        accessToken: token,
        profile: profile,
      );
      return true;
    } catch (e) {
      state = AuthState.error(_formatError(e));
    }
    return false;
  }

  Future<bool> register({
    String? phone,
    String? email,
    required String password,
    required String firstName,
    required String lastName,
  }) async {
    state = const AuthState.loading();
    try {
      final authRepo = ref.read(authRepositoryProvider);
      await authRepo.register(
        phone: phone,
        password: password,
        firstName: firstName,
        lastName: lastName,
        email: email,
      );
      state = const AuthState.unauthenticated();
      return true;
    } catch (e) {
      state = AuthState.error(_formatError(e));
      return false;
    }
  }

  String _formatError(Object error) => formatApiError(error);

  Future<void> logout() async {
    final authRepo = ref.read(authRepositoryProvider);
    await authRepo.clearTokens();
    state = const AuthState.unauthenticated();
  }

  Future<void> updateProfile(UserProfile profile) async {
    final currentState = state;
    if (currentState is _Authenticated) {
      state = currentState.copyWith(profile: profile);
      await ref.read(authRepositoryProvider).saveUserProfile(profile);
    }
  }
}

final themeModeProvider = StateNotifierProvider<ThemeModeNotifier, ThemeMode>((ref) {
  return ThemeModeNotifier(ref);
});

class ThemeModeNotifier extends StateNotifier<ThemeMode> {
  ThemeModeNotifier(this.ref) : super(ThemeMode.system) {
    _loadThemeMode();
  }

  final Ref ref;

  Future<void> _loadThemeMode() async {
    try {
      final authRepo = ref.read(authRepositoryProvider);
      final themeModeStr = await authRepo.getThemeMode();
      if (themeModeStr != null) {
        state = ThemeMode.values.firstWhere(
          (e) => e.name == themeModeStr,
          orElse: () => ThemeMode.system,
        );
      }
    } catch (_) {
      // Keep default ThemeMode.system if secure storage fails.
    }
  }

  Future<void> setThemeMode(ThemeMode mode) async {
    state = mode;
    await ref.read(authRepositoryProvider).saveThemeMode(mode.name);
  }
}

extension AuthStateX on AuthState {
  bool get isAuthenticated => this is _Authenticated;
  bool get isUnauthenticated => this is _Unauthenticated;
  bool get isLoading => this is _Loading;
  bool get isError => this is _Error;

  String? get accessToken => switch (this) {
    _Authenticated(:final accessToken) => accessToken,
    _ => null,
  };

  UserProfile? get profile => switch (this) {
    _Authenticated(:final profile) => profile,
    _ => null,
  };

  String? get errorMessage => switch (this) {
    _Error(:final message) => message,
    _ => null,
  };
}
