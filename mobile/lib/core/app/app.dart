import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:pharmalink/core/auth/auth_provider.dart';
import 'package:pharmalink/core/constants/app_constants.dart';
import 'package:pharmalink/core/theme/app_theme.dart';
import 'package:pharmalink/features/auth/screens/login_screen.dart';
import 'package:pharmalink/features/auth/screens/otp_verification_screen.dart';
import 'package:pharmalink/features/auth/screens/register_screen.dart';
import 'package:pharmalink/features/cart/screens/cart_screen.dart';
import 'package:pharmalink/features/legal/data/legal_content.dart';
import 'package:pharmalink/features/legal/screens/legal_screen.dart';
import 'package:pharmalink/features/legal/screens/settings_screen.dart';
import 'package:pharmalink/features/medicines/screens/medicine_detail_screen.dart';
import 'package:pharmalink/features/medicines/screens/medicine_search_screen.dart';
import 'package:pharmalink/features/notifications/screens/notification_center_screen.dart';
import 'package:pharmalink/features/orders/screens/order_detail_screen.dart';
import 'package:pharmalink/features/orders/screens/order_history_screen.dart';
import 'package:pharmalink/features/payments/screens/checkout_screen.dart';
import 'package:pharmalink/features/payments/screens/momo_payment_screen.dart';
import 'package:pharmalink/features/pharmacies/screens/pharmacy_finder_screen.dart';
import 'package:pharmalink/features/prescriptions/screens/prescription_upload_screen.dart';
import 'package:pharmalink/shared/widgets/bottom_nav_bar.dart';

class _RouterRefreshNotifier extends ChangeNotifier {
  void refresh() => notifyListeners();
}

final routerProvider = Provider<GoRouter>((ref) {
  final refreshNotifier = _RouterRefreshNotifier();
  ref.listen<AuthState>(authStateProvider, (previous, next) {
    refreshNotifier.refresh();
  });

  final router = GoRouter(
    initialLocation: AppConstants.initialRoute,
    refreshListenable: refreshNotifier,
    redirect: (context, state) {
      final authState = ref.read(authStateProvider);
      final isLoggedIn = authState.accessToken != null;
      final isAuthRoute = state.matchedLocation.startsWith('/auth');
      final isLegalRoute = state.matchedLocation.startsWith('/legal');

      if (!isLoggedIn && !isAuthRoute && !isLegalRoute) {
        return '/auth/login';
      }
      if (isLoggedIn && isAuthRoute) {
        return AppConstants.homeRoute;
      }
      return null;
    },
    routes: [
      GoRoute(
        path: '/auth/login',
        name: 'login',
        builder: (context, state) => const LoginScreen(),
      ),
      GoRoute(
        path: '/auth/register',
        name: 'register',
        builder: (context, state) => const RegisterScreen(),
      ),
      GoRoute(
        path: '/auth/otp',
        name: 'otp',
        builder: (context, state) => const OtpVerificationScreen(),
      ),
      GoRoute(
        path: AppConstants.termsRoute,
        name: 'legal-terms',
        builder: (context, state) =>
            const LegalScreen(type: LegalDocumentType.terms),
      ),
      GoRoute(
        path: AppConstants.privacyRoute,
        name: 'legal-privacy',
        builder: (context, state) =>
            const LegalScreen(type: LegalDocumentType.privacy),
      ),
      StatefulShellRoute.indexedStack(
        builder: (context, state, navigationShell) {
          return BottomNavBar(navigationShell: navigationShell);
        },
        branches: [
          StatefulShellBranch(
            routes: [
              GoRoute(
                path: AppConstants.homeRoute,
                name: 'home',
                builder: (context, state) => const MedicineSearchScreen(),
              ),
              GoRoute(
                path: '${AppConstants.medicineDetailRoute}/:id',
                name: 'medicine-detail',
                builder: (context, state) => MedicineDetailScreen(
                  medicineId: state.pathParameters['id']!,
                ),
              ),
            ],
          ),
          StatefulShellBranch(
            routes: [
              GoRoute(
                path: AppConstants.pharmaciesRoute,
                name: 'pharmacies-home',
                builder: (context, state) => PharmacyFinderScreen(
                  medicineId: state.uri.queryParameters['medicineId'] ?? '',
                ),
                routes: [
                  GoRoute(
                    path: ':medicineId',
                    name: 'pharmacies',
                    builder: (context, state) => PharmacyFinderScreen(
                      medicineId: state.pathParameters['medicineId']!,
                    ),
                  ),
                ],
              ),
            ],
          ),
          StatefulShellBranch(
            routes: [
              GoRoute(
                path: AppConstants.cartRoute,
                name: 'cart',
                builder: (context, state) => const CartScreen(),
              ),
              GoRoute(
                path: AppConstants.checkoutRoute,
                name: 'checkout',
                builder: (context, state) => const CheckoutScreen(),
              ),
              GoRoute(
                path: '${AppConstants.momoPaymentRoute}/:orderId',
                name: 'momo-payment',
                builder: (context, state) => MoMoPaymentScreen(
                  orderId: state.pathParameters['orderId']!,
                ),
              ),
            ],
          ),
          StatefulShellBranch(
            routes: [
              GoRoute(
                path: AppConstants.ordersRoute,
                name: 'orders',
                builder: (context, state) => const OrderHistoryScreen(),
              ),
              GoRoute(
                path: '${AppConstants.orderDetailRoute}/:id',
                name: 'order-detail',
                builder: (context, state) => OrderDetailScreen(
                  orderId: state.pathParameters['id']!,
                ),
              ),
              GoRoute(
                path: AppConstants.prescriptionsRoute,
                name: 'prescriptions',
                builder: (context, state) => const PrescriptionUploadScreen(),
              ),
              GoRoute(
                path: AppConstants.notificationsRoute,
                name: 'notifications',
                builder: (context, state) => const NotificationCenterScreen(),
              ),
              GoRoute(
                path: AppConstants.settingsRoute,
                name: 'settings',
                builder: (context, state) => const SettingsScreen(),
              ),
            ],
          ),
        ],
      ),
    ],
  );

  ref.onDispose(() {
    refreshNotifier.dispose();
    router.dispose();
  });

  return router;
});

class PharmaLinkApp extends ConsumerWidget {
  const PharmaLinkApp({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final router = ref.watch(routerProvider);
    final themeMode = ref.watch(themeModeProvider);

    return MaterialApp.router(
      title: AppConstants.appName,
      debugShowCheckedModeBanner: false,
      theme: AppTheme.lightTheme,
      darkTheme: AppTheme.darkTheme,
      themeMode: themeMode,
      routerConfig: router,
      builder: (context, child) {
        final content = MediaQuery(
          data: MediaQuery.of(context).copyWith(
            textScaler: TextScaler.linear(
              MediaQuery.of(context).textScaler.scale(1.0).clamp(0.85, 1.3),
            ),
          ),
          child: child!,
        );

        return LayoutBuilder(
          builder: (context, constraints) {
            if (constraints.maxWidth > 600) {
              final isDark = Theme.of(context).brightness == Brightness.dark;
              return Container(
                color: isDark ? const Color(0xFF0F1210) : const Color(0xFFE8ECE2),
                alignment: Alignment.center,
                child: Container(
                  constraints: const BoxConstraints(maxWidth: 440),
                  clipBehavior: Clip.antiAlias,
                  decoration: BoxDecoration(
                    color: Theme.of(context).scaffoldBackgroundColor,
                    boxShadow: [
                      BoxShadow(
                        color: Colors.black.withValues(alpha: isDark ? 0.35 : 0.12),
                        blurRadius: 24,
                        offset: const Offset(0, 8),
                      ),
                    ],
                    border: Border.symmetric(
                      vertical: BorderSide(
                        color: Theme.of(context).colorScheme.outlineVariant,
                        width: 1,
                      ),
                    ),
                  ),
                  child: content,
                ),
              );
            }
            return content;
          },
        );
      },
    );
  }
}
