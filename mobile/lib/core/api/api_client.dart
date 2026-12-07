import 'package:flutter/foundation.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:dio/dio.dart';

import '../constants/app_constants.dart';
import '../auth/auth_repository.dart';

final dioProvider = Provider<Dio>((ref) {
  final dio = Dio(
    BaseOptions(
      baseUrl: AppConstants.apiBaseUrl,
      connectTimeout: Duration(
        milliseconds: int.parse(AppConstants.apiTimeout),
      ),
      receiveTimeout: Duration(
        milliseconds: int.parse(AppConstants.apiTimeout),
      ),
      // Browser XMLHttpRequest errors on GET/HEAD requests if sendTimeout is non-null on Web.
      sendTimeout: kIsWeb
          ? null
          : Duration(milliseconds: int.parse(AppConstants.apiTimeout)),
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
    ),
  );

  // Auth interceptor
  dio.interceptors.add(AuthInterceptor(ref));

  // Logging interceptor (only in debug)
  dio.interceptors.add(
    LogInterceptor(
      request: true,
      requestHeader: false,
      requestBody: false,
      responseHeader: true,
      responseBody: true,
      error: true,
      logPrint: (obj) => debugPrint('[DIO] $obj'),
    ),
  );

  // Error mapping interceptor
  dio.interceptors.add(ErrorMappingInterceptor());

  return dio;
});

class AuthInterceptor extends Interceptor {
  AuthInterceptor(this.ref);

  final Ref ref;

  @override
  void onRequest(
    RequestOptions options,
    RequestInterceptorHandler handler,
  ) async {
    // Skip auth for auth endpoints
    if (_isAuthEndpoint(options.path)) {
      return handler.next(options);
    }

    final authRepo = ref.read(authRepositoryProvider);
    final tokens = await authRepo.getTokens();

    if (tokens != null) {
      options.headers['Authorization'] = 'Bearer ${tokens['accessToken']}';
    }

    return handler.next(options);
  }

  bool _isAuthEndpoint(String path) {
    return path.contains('/auth/login') ||
        path.contains('/auth/register');
  }
}

class ErrorMappingInterceptor extends Interceptor {
  @override
  void onError(DioException err, ErrorInterceptorHandler handler) {
    AppException exception;

    switch (err.type) {
      case DioExceptionType.connectionTimeout:
      case DioExceptionType.sendTimeout:
      case DioExceptionType.receiveTimeout:
        exception = AppException(
          type: ExceptionType.timeout,
          message: 'Connection timeout. Please check your internet connection.',
          originalError: err,
        );
        break;
      case DioExceptionType.connectionError:
        exception = AppException(
          type: ExceptionType.network,
          message: kDebugMode
              ? 'Cannot connect to PharmaLink API at ${AppConstants.apiBaseUrl}. Ensure the backend server is running and check your network.'
              : 'Unable to connect to the PharmaLink server. Please check your internet connection and try again.',
          originalError: err,
        );
        break;
      case DioExceptionType.badResponse:
        final statusCode = err.response?.statusCode ?? 0;
        final data = err.response?.data;

        if (statusCode == 401) {
          final isAuthLoginOrRegister =
              err.requestOptions.path.contains('/auth/login') ||
              err.requestOptions.path.contains('/auth/register');
          final backendMessage = _extractErrorMessageOrNull(data);
          exception = AppException(
            type: ExceptionType.unauthorized,
            message: isAuthLoginOrRegister
                ? (backendMessage ?? 'Invalid email/phone or password.')
                : (backendMessage ?? 'Session expired. Please log in again.'),
            originalError: err,
            statusCode: statusCode,
          );
        } else if (statusCode == 403) {
          exception = AppException(
            type: ExceptionType.forbidden,
            message: 'You do not have permission to perform this action.',
            originalError: err,
            statusCode: statusCode,
          );
        } else if (statusCode == 404) {
          exception = AppException(
            type: ExceptionType.notFound,
            message: 'The requested resource was not found.',
            originalError: err,
            statusCode: statusCode,
          );
        } else if (statusCode >= 500) {
          exception = AppException(
            type: ExceptionType.server,
            message: 'Server error. Please try again later.',
            originalError: err,
            statusCode: statusCode,
          );
        } else {
          final message = _extractErrorMessage(data);
          exception = AppException(
            type: ExceptionType.api,
            message: message,
            originalError: err,
            statusCode: statusCode,
          );
        }
        break;
      case DioExceptionType.cancel:
        exception = AppException(
          type: ExceptionType.cancelled,
          message: 'Request was cancelled.',
          originalError: err,
        );
        break;
      case DioExceptionType.unknown:
        exception = AppException(
          type: ExceptionType.unknown,
          message: 'An unexpected error occurred. Please try again.',
          originalError: err,
        );
        break;
      default:
        exception = AppException(
          type: ExceptionType.unknown,
          message: 'An error occurred.',
          originalError: err,
        );
    }

    return handler.next(
      DioException(
        requestOptions: err.requestOptions,
        error: exception,
        response: err.response,
        type: err.type,
      ),
    );
  }

  String _extractErrorMessage(dynamic data) {
    return _extractErrorMessageOrNull(data) ?? 'An error occurred';
  }

  String? _extractErrorMessageOrNull(dynamic data) {
    if (data == null) return null;

    if (data is Map<String, dynamic>) {
      if (data['message'] is String && (data['message'] as String).isNotEmpty) {
        return data['message'] as String;
      }
      final err = data['error'];
      if (err is Map && err['message'] is String && (err['message'] as String).isNotEmpty) {
        return err['message'] as String;
      }
      if (err is String && err.isNotEmpty) return err;
      if (data['detail'] is String && (data['detail'] as String).isNotEmpty) {
        return data['detail'] as String;
      }
      if (data['errors'] is List) {
        final errors = data['errors'] as List;
        if (errors.isNotEmpty && errors.first is Map) {
          return errors.first['message'] as String? ?? 'Validation error';
        }
        if (errors.isNotEmpty) return errors.join(', ');
      }
    }

    return null;
  }
}

enum ExceptionType {
  network,
  timeout,
  unauthorized,
  forbidden,
  notFound,
  server,
  api,
  cancelled,
  unknown,
}

class AppException implements Exception {
  const AppException({
    required this.type,
    required this.message,
    this.originalError,
    this.statusCode,
  });

  final ExceptionType type;
  final String message;
  final dynamic originalError;
  final int? statusCode;

  @override
  String toString() => 'AppException($type): $message';
}

String formatApiError(Object error) {
  if (error is DioException) {
    final mapped = error.error;
    if (mapped is AppException) {
      return mapped.message;
    }
    if (error.message != null && error.message!.isNotEmpty) {
      return error.message!;
    }
  }
  if (error is AppException) {
    return error.message;
  }
  return error.toString();
}
