import 'dart:convert';

import 'package:dio/dio.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:pharmalink/core/api/api_client.dart';
import 'package:pharmalink/core/app/app.dart';
import 'package:pharmalink/core/auth/auth_provider.dart';
import 'package:pharmalink/core/auth/auth_repository.dart';
import 'package:pharmalink/core/theme/app_theme.dart';

class _FakeHttpAdapter implements HttpClientAdapter {
  _FakeHttpAdapter(this.handler);

  final Future<ResponseBody> Function(RequestOptions options) handler;

  @override
  Future<ResponseBody> fetch(
    RequestOptions options,
    Stream<List<int>>? requestStream,
    Future<void>? cancelFuture,
  ) => handler(options);

  @override
  void close({bool force = false}) {}
}

class _InMemorySecureStorage extends FlutterSecureStorage {
  final Map<String, String> store = {};

  @override
  Future<void> write({
    required String key,
    required String? value,
    AppleOptions? iOptions,
    AndroidOptions? aOptions,
    LinuxOptions? lOptions,
    WebOptions? webOptions,
    AppleOptions? mOptions,
    WindowsOptions? wOptions,
  }) async {
    if (value == null) {
      store.remove(key);
    } else {
      store[key] = value;
    }
  }

  @override
  Future<String?> read({
    required String key,
    AppleOptions? iOptions,
    AndroidOptions? aOptions,
    LinuxOptions? lOptions,
    WebOptions? webOptions,
    AppleOptions? mOptions,
    WindowsOptions? wOptions,
  }) async => store[key];

  @override
  Future<void> delete({
    required String key,
    AppleOptions? iOptions,
    AndroidOptions? aOptions,
    LinuxOptions? lOptions,
    WebOptions? webOptions,
    AppleOptions? mOptions,
    WindowsOptions? wOptions,
  }) async {
    store.remove(key);
  }
}

ResponseBody _jsonResponse(int statusCode, Map<String, dynamic> body) {
  return ResponseBody.fromString(
    jsonEncode(body),
    statusCode,
    headers: {
      Headers.contentTypeHeader: ['application/json; charset=utf-8'],
    },
  );
}

void main() {
  group('Auth envelope, error mapping, and router stability', () {
    test('AuthRepository.login unwraps backend { success, data } envelope', () async {
      final dio = Dio(BaseOptions(baseUrl: 'http://localhost:4000/v1'));
      dio.httpClientAdapter = _FakeHttpAdapter((options) async {
        expect(options.path, '/auth/login');
        return _jsonResponse(200, {
          'success': true,
          'data': {
            'user': {
              'id': 'u-1',
              'email': null,
              'phone': '+233241234567',
              'role': 'CUSTOMER',
              'first_name': 'Kwame',
              'last_name': null,
              'status': 'ACTIVE',
            },
            'token': 'jwt-token-123',
          },
        });
      });

      final repo = AuthRepository(
        secureStorage: _InMemorySecureStorage(),
        dio: dio,
      );

      final result = await repo.login(
        identifier: '0241234567',
        password: 'Password1',
      );
      expect(result['token'], 'jwt-token-123');

      final profile = UserProfile.fromJson(result['user'] as Map<String, dynamic>);
      expect(profile.firstName, 'Kwame');
      expect(profile.lastName, '');
      expect(profile.email, '');
      expect(profile.phone, '+233241234567');
    });

    test('AuthStateNotifier.login authenticates and stores profile', () async {
      final storage = _InMemorySecureStorage();
      final dio = Dio(BaseOptions(baseUrl: 'http://localhost:4000/v1'));
      dio.interceptors.add(ErrorMappingInterceptor());
      dio.httpClientAdapter = _FakeHttpAdapter((options) async {
        return _jsonResponse(200, {
          'success': true,
          'data': {
            'user': {
              'id': 'u-2',
              'email': null,
              'phone': '+233241234567',
              'role': 'CUSTOMER',
              'first_name': 'Ama',
              'last_name': 'Mensah',
              'status': 'ACTIVE',
            },
            'token': 'jwt-token-456',
          },
        });
      });

      final repo = AuthRepository(secureStorage: storage, dio: dio);
      final container = ProviderContainer(
        overrides: [authRepositoryProvider.overrideWithValue(repo)],
      );
      addTearDown(container.dispose);

      final notifier = container.read(authStateProvider.notifier);
      final ok = await notifier.login(
        identifier: '0241234567',
        password: 'Password1',
      );

      expect(ok, isTrue);
      final authState = container.read(authStateProvider);
      expect(authState.isAuthenticated, isTrue);
      expect(authState.accessToken, 'jwt-token-456');
      expect(authState.profile?.firstName, 'Ama');
      expect(await repo.getUserProfile(), isNotNull);
    });

    test('ErrorMappingInterceptor surfaces backend message on /auth/login 401', () async {
      final storage = _InMemorySecureStorage();
      final dio = Dio(BaseOptions(baseUrl: 'http://localhost:4000/v1'));
      dio.interceptors.add(ErrorMappingInterceptor());
      dio.httpClientAdapter = _FakeHttpAdapter((options) async {
        return _jsonResponse(401, {
          'error': {
            'code': 'UNAUTHORIZED',
            'message': 'Invalid email/phone or password.',
          },
        });
      });

      final repo = AuthRepository(secureStorage: storage, dio: dio);
      final container = ProviderContainer(
        overrides: [authRepositoryProvider.overrideWithValue(repo)],
      );
      addTearDown(container.dispose);

      final notifier = container.read(authStateProvider.notifier);
      final ok = await notifier.login(
        identifier: '0241234567',
        password: 'WrongPassword1',
      );

      expect(ok, isFalse);
      final authState = container.read(authStateProvider);
      expect(authState.isError, isTrue);
      expect(authState.errorMessage, 'Invalid email/phone or password.');
    });

    test('AppTheme caches light and dark themes and router stays stable', () async {
      expect(identical(AppTheme.lightTheme, AppTheme.lightTheme), isTrue);
      expect(identical(AppTheme.darkTheme, AppTheme.darkTheme), isTrue);

      final storage = _InMemorySecureStorage();
      final dio = Dio(BaseOptions(baseUrl: 'http://localhost:4000/v1'));
      final repo = AuthRepository(secureStorage: storage, dio: dio);

      final container = ProviderContainer(
        overrides: [authRepositoryProvider.overrideWithValue(repo)],
      );
      addTearDown(container.dispose);

      final routerBefore = container.read(routerProvider);
      await container.read(authStateProvider.notifier).logout();
      final routerAfter = container.read(routerProvider);

      expect(identical(routerBefore, routerAfter), isTrue);
    });
  });
}
