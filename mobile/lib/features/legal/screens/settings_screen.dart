import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../../../core/auth/auth_provider.dart';
import '../../../core/constants/app_constants.dart';
import '../../../shared/widgets/pharma_button.dart';
import '../widgets/data_deletion_dialog.dart';

class SettingsScreen extends ConsumerWidget {
  const SettingsScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final theme = Theme.of(context);
    final colorScheme = theme.colorScheme;
    final authState = ref.watch(authStateProvider);
    final profile = authState.profile;
    final themeMode = ref.watch(themeModeProvider);

    return Scaffold(
      appBar: AppBar(title: const Text('Account & Legal')),
      body: SafeArea(
        child: ListView(
          padding: const EdgeInsets.all(16),
          children: [
            // Account Summary Card
            if (profile != null)
              Card(
                margin: const EdgeInsets.only(bottom: 16),
                child: Padding(
                  padding: const EdgeInsets.all(16),
                  child: Row(
                    children: [
                      CircleAvatar(
                        radius: 26,
                        backgroundColor: colorScheme.primaryContainer,
                        child: Text(
                          '${profile.firstName.isNotEmpty ? profile.firstName[0] : ''}${profile.lastName.isNotEmpty ? profile.lastName[0] : ''}'
                              .toUpperCase(),
                          style: theme.textTheme.titleMedium?.copyWith(
                            color: colorScheme.onPrimaryContainer,
                            fontWeight: FontWeight.w700,
                          ),
                        ),
                      ),
                      const SizedBox(width: 14),
                      Expanded(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(
                              '${profile.firstName} ${profile.lastName}'.trim(),
                              style: theme.textTheme.titleMedium?.copyWith(
                                fontWeight: FontWeight.w600,
                              ),
                            ),
                            const SizedBox(height: 2),
                            Text(
                              profile.phone.isNotEmpty
                                  ? profile.phone
                                  : profile.email,
                              style: theme.textTheme.bodySmall?.copyWith(
                                color: colorScheme.onSurfaceVariant,
                              ),
                            ),
                          ],
                        ),
                      ),
                    ],
                  ),
                ),
              ),

            // Appearance Section
            Padding(
              padding: const EdgeInsets.fromLTRB(4, 4, 4, 8),
              child: Text(
                'Appearance',
                style: theme.textTheme.labelLarge?.copyWith(
                  color: colorScheme.onSurfaceVariant,
                ),
              ),
            ),
            Card(
              margin: const EdgeInsets.only(bottom: 16),
              child: Padding(
                padding: const EdgeInsets.symmetric(
                  horizontal: 16,
                  vertical: 12,
                ),
                child: Row(
                  children: [
                    const Icon(Icons.brightness_6_outlined, size: 20),
                    const SizedBox(width: 12),
                    Expanded(
                      child: Text(
                        'Theme Mode',
                        style: theme.textTheme.bodyLarge,
                      ),
                    ),
                    DropdownButton<ThemeMode>(
                      value: themeMode,
                      underline: const SizedBox.shrink(),
                      items: const [
                        DropdownMenuItem(
                          value: ThemeMode.system,
                          child: Text('System'),
                        ),
                        DropdownMenuItem(
                          value: ThemeMode.light,
                          child: Text('Light'),
                        ),
                        DropdownMenuItem(
                          value: ThemeMode.dark,
                          child: Text('Dark'),
                        ),
                      ],
                      onChanged: (mode) {
                        if (mode != null) {
                          ref
                              .read(themeModeProvider.notifier)
                              .setThemeMode(mode);
                        }
                      },
                    ),
                  ],
                ),
              ),
            ),

            // Legal & Privacy Section
            Padding(
              padding: const EdgeInsets.fromLTRB(4, 4, 4, 8),
              child: Text(
                'Legal & Privacy',
                style: theme.textTheme.labelLarge?.copyWith(
                  color: colorScheme.onSurfaceVariant,
                ),
              ),
            ),
            Card(
              margin: const EdgeInsets.only(bottom: 16),
              child: Column(
                children: [
                  ListTile(
                    leading: const Icon(Icons.description_outlined),
                    title: const Text('Terms of Service'),
                    subtitle: const Text('Platform rules and pharmacy usage'),
                    trailing: const Icon(Icons.chevron_right, size: 18),
                    onTap: () => context.push(AppConstants.termsRoute),
                  ),
                  const Divider(height: 1),
                  ListTile(
                    leading: const Icon(Icons.verified_user_outlined),
                    title: const Text('Privacy & Prescription Safety'),
                    subtitle: const Text('Ghana Data Protection Act 843'),
                    trailing: const Icon(Icons.chevron_right, size: 18),
                    onTap: () => context.push(AppConstants.privacyRoute),
                  ),
                  const Divider(height: 1),
                  ListTile(
                    leading: Icon(
                      Icons.person_off_outlined,
                      color: colorScheme.error,
                    ),
                    title: Text(
                      'Request Account & Data Deletion',
                      style: TextStyle(color: colorScheme.error),
                    ),
                    subtitle: const Text(
                      'Delete profile & exercise Act 843 rights',
                    ),
                    trailing: const Icon(Icons.chevron_right, size: 18),
                    onTap: () => showDataDeletionDialog(
                      context,
                      userEmail: profile?.email,
                      userPhone: profile?.phone,
                    ),
                  ),
                ],
              ),
            ),

            // Sign Out
            PharmaButton(
              label: 'Sign Out',
              style: PharmaButtonStyle.outline,
              size: PharmaButtonSize.large,
              isFullWidth: true,
              leadingIcon: Icons.logout,
              onPressed: () async {
                await ref.read(authStateProvider.notifier).logout();
                if (context.mounted) {
                  context.go(AppConstants.loginRoute);
                }
              },
            ),
            const SizedBox(height: 24),
            Center(
              child: Text(
                '${AppConstants.appName} v${AppConstants.appVersion}',
                style: theme.textTheme.bodySmall?.copyWith(
                  color: colorScheme.onSurfaceVariant,
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }
}
