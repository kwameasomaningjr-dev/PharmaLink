import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:url_launcher/url_launcher.dart';
import '../../../core/constants/app_constants.dart';
import '../../../shared/widgets/pharma_button.dart';

Future<void> showDataDeletionDialog(
  BuildContext context, {
  String? userEmail,
  String? userPhone,
}) async {
  final colorScheme = Theme.of(context).colorScheme;
  final theme = Theme.of(context);

  final identityHint = [
    if (userEmail != null && userEmail.isNotEmpty) 'Email: $userEmail',
    if (userPhone != null && userPhone.isNotEmpty) 'Phone: $userPhone',
  ].join('\n');

  final mailBody = Uri.encodeComponent(
    'Hello PharmaLink Data Protection Team,\n\n'
    'I would like to request deletion of my PharmaLink account and personal data '
    'in accordance with the Ghana Data Protection Act, 2012 (Act 843).\n\n'
    '${identityHint.isNotEmpty ? "$identityHint\n\n" : ""}'
    'Please confirm once my personal profile has been deleted or anonymized.\n',
  );

  final mailUri = Uri.parse(
    'mailto:${AppConstants.supportEmail}'
    '?subject=${Uri.encodeComponent("Account & Data Deletion Request - PharmaLink")}'
    '&body=$mailBody',
  );

  await showDialog<void>(
    context: context,
    builder: (dialogContext) {
      return AlertDialog(
        icon: Icon(
          Icons.gpp_maybe_outlined,
          color: colorScheme.error,
          size: 32,
        ),
        title: const Text('Request Account & Data Deletion'),
        content: SingleChildScrollView(
          child: Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                'Under the Ghana Data Protection Act, 2012 (Act 843), you may request permanent deletion or anonymization of your personal account details.',
                style: theme.textTheme.bodyMedium,
              ),
              const SizedBox(height: 12),
              Container(
                padding: const EdgeInsets.all(12),
                decoration: BoxDecoration(
                  color: colorScheme.surfaceContainerHighest.withValues(alpha: 0.45),
                  borderRadius: BorderRadius.circular(12),
                ),
                child: Text(
                  'Note: Dispensing audit logs and verified prescription records may be retained securely for the statutory period required by Ghana Pharmacy Council regulations.',
                  style: theme.textTheme.bodySmall,
                ),
              ),
              const SizedBox(height: 12),
              Text(
                'Support email: ${AppConstants.supportEmail}',
                style: theme.textTheme.labelMedium?.copyWith(
                  color: colorScheme.primary,
                ),
              ),
            ],
          ),
        ),
        actions: [
          TextButton(
            onPressed: () async {
              await Clipboard.setData(
                const ClipboardData(text: AppConstants.supportEmail),
              );
              if (dialogContext.mounted) {
                Navigator.of(dialogContext).pop();
                ScaffoldMessenger.of(context).showSnackBar(
                  const SnackBar(
                    content: Text(
                      'Support email copied: ${AppConstants.supportEmail}',
                    ),
                  ),
                );
              }
            },
            child: const Text('Copy Email'),
          ),
          TextButton(
            onPressed: () => Navigator.of(dialogContext).pop(),
            child: const Text('Cancel'),
          ),
          PharmaButton(
            label: 'Email Support',
            style: PharmaButtonStyle.destructive,
            size: PharmaButtonSize.small,
            onPressed: () async {
              Navigator.of(dialogContext).pop();
              try {
                final launched = await launchUrl(
                  mailUri,
                  mode: LaunchMode.externalApplication,
                );
                if (!launched && context.mounted) {
                  await Clipboard.setData(
                    const ClipboardData(text: AppConstants.supportEmail),
                  );
                  if (context.mounted) {
                    ScaffoldMessenger.of(context).showSnackBar(
                      const SnackBar(
                        content: Text(
                          'No email app found. Support address copied: ${AppConstants.supportEmail}',
                        ),
                      ),
                    );
                  }
                }
              } catch (_) {
                if (context.mounted) {
                  await Clipboard.setData(
                    const ClipboardData(text: AppConstants.supportEmail),
                  );
                  if (context.mounted) {
                    ScaffoldMessenger.of(context).showSnackBar(
                      const SnackBar(
                        content: Text(
                          'Could not open mail app. Copied: ${AppConstants.supportEmail}',
                        ),
                      ),
                    );
                  }
                }
              }
            },
          ),
        ],
      );
    },
  );
}
