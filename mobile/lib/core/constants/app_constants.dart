import 'package:flutter/foundation.dart';

class AppConstants {
  static const String appName = 'PharmaLink';
  static const String appVersion = '1.0.0';

  static String get _defaultLocalHost {
    // Android emulators reach the host machine via 10.0.2.2 rather than localhost.
    if (!kIsWeb && defaultTargetPlatform == TargetPlatform.android) {
      return '10.0.2.2';
    }
    return 'localhost';
  }

  static String get apiBaseUrl {
    const configured = String.fromEnvironment('API_BASE_URL');
    if (configured.isNotEmpty) return configured;
    return 'http://$_defaultLocalHost:4000/v1';
  }

  static const String apiTimeout = '30000';

  // Routes
  static const String initialRoute = '/';
  static const String homeRoute = '/';
  static const String medicineDetailRoute = '/medicine';
  static const String pharmaciesRoute = '/pharmacies';
  static const String cartRoute = '/cart';
  static const String checkoutRoute = '/checkout';
  static const String momoPaymentRoute = '/payment/momo';
  static const String ordersRoute = '/orders';
  static const String orderDetailRoute = '/order';
  static const String prescriptionsRoute = '/prescriptions';
  static const String notificationsRoute = '/notifications';
  static const String settingsRoute = '/settings';

  // Legal Routes & Web URLs
  static const String termsRoute = '/legal/terms';
  static const String privacyRoute = '/legal/privacy';
  static String get webBaseUrl {
    const configured = String.fromEnvironment('WEB_BASE_URL');
    if (configured.isNotEmpty) return configured;
    return 'http://$_defaultLocalHost:4000';
  }

  static String get termsWebUrl => '$webBaseUrl/terms';
  static String get privacyWebUrl => '$webBaseUrl/privacy';
  static const String supportEmail = 'support@ghpharmalink.com';

  // Auth Routes
  static const String loginRoute = '/auth/login';
  static const String registerRoute = '/auth/register';
  static const String otpRoute = '/auth/otp';

  // Storage Keys
  static const String accessTokenKey = 'access_token';
  static const String refreshTokenKey = 'refresh_token';
  static const String tokenVersionKey = 'token_version';
  static const String userProfileKey = 'user_profile';
  static const String themeModeKey = 'theme_mode';
  static const String fcmTokenKey = 'fcm_token';

  // Pagination
  static const int defaultPageSize = 20;
  static const int maxPageSize = 100;

  // Image Upload
  static const int maxImageSizeBytes = 5 * 1024 * 1024; // 5MB
  static const List<String> allowedImageExtensions = ['jpg', 'jpeg', 'png', 'webp'];

  // Location
  static const double defaultSearchRadiusKm = 10.0;
  static const int locationTimeoutSeconds = 15;

  // Payments
  static const String currencyCode = 'GHS';
  static const int momoTimeoutSeconds = 300;

  // Notifications
  static const String notificationChannelId = 'pharmalink_notifications';
  static const String notificationChannelName = 'PharmaLink Notifications';
  static const String notificationChannelDescription =
      'Order updates, prescription status, and promotions';

  // Feature Flags
  static const bool enablePrescriptionUpload = true;
  static const bool enablePharmacyFinder = true;
  static const bool enablePushNotifications = true;
  static const bool enableDarkMode = true;
}