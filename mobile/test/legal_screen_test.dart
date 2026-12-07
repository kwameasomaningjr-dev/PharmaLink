import 'package:flutter/gestures.dart';
import 'package:flutter/material.dart';
import 'package:flutter/rendering.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:pharmalink/core/app/app.dart';
import 'package:pharmalink/core/auth/auth_provider.dart';
import 'package:pharmalink/core/constants/app_constants.dart';
import 'package:pharmalink/features/legal/data/legal_content.dart';
import 'package:pharmalink/features/legal/screens/legal_screen.dart';
import 'package:pharmalink/features/legal/screens/settings_screen.dart';
import 'package:pharmalink/features/prescriptions/screens/prescription_upload_screen.dart';

class _FakeUnauthNotifier extends AuthStateNotifier {
  @override
  AuthState build() => const AuthState.unauthenticated();
}

void _tapRichTextSpan(WidgetTester tester, String targetText) {
  final richTextFinder = find.byWidgetPredicate(
    (widget) =>
        widget is RichText && widget.text.toPlainText().contains(targetText),
  );
  expect(richTextFinder, findsOneWidget);

  final renderParagraph = tester.renderObject<RenderParagraph>(richTextFinder);
  final plainText = renderParagraph.text.toPlainText();
  final index = plainText.indexOf(targetText);
  expect(index, greaterThanOrEqualTo(0));

  bool tapped = false;
  renderParagraph.text.visitChildren((span) {
    if (span is TextSpan && span.text == targetText) {
      final recognizer = span.recognizer;
      if (recognizer is TapGestureRecognizer && recognizer.onTap != null) {
        recognizer.onTap!();
        tapped = true;
        return false;
      }
    }
    return true;
  });
  expect(tapped, isTrue, reason: 'Expected TapGestureRecognizer for $targetText');
}

void main() {
  group('LegalContent', () {
    test('provides Ghana-compliant Terms of Service and Privacy Policy', () {
      expect(LegalContent.termsOfService.title, 'Terms of Service');
      expect(LegalContent.termsOfService.sections, isNotEmpty);
      expect(LegalContent.termsOfService.webUrl, AppConstants.termsWebUrl);

      expect(
        LegalContent.privacyPolicy.title,
        'Privacy & Prescription Safety',
      );
      expect(LegalContent.privacyPolicy.eyebrow, contains('ACT 843'));
      expect(LegalContent.privacyPolicy.sections.length, greaterThanOrEqualTo(6));
      expect(LegalContent.privacyPolicy.webUrl, AppConstants.privacyWebUrl);
      expect(
        LegalContent.privacyPolicy.footerNote,
        contains(AppConstants.supportEmail),
      );
    });
  });

  group('LegalScreen', () {
    testWidgets('renders Terms of Service without deletion card', (tester) async {
      await tester.pumpWidget(
        ProviderScope(
          overrides: [
            authStateProvider.overrideWith(_FakeUnauthNotifier.new),
          ],
          child: const MaterialApp(
            home: LegalScreen(type: LegalDocumentType.terms),
          ),
        ),
      );

      expect(find.text('Terms of Service'), findsWidgets);
      expect(find.text('1. What PharmaLink Does'), findsOneWidget);
      expect(find.text('Request Account & Data Deletion'), findsNothing);
    });

    testWidgets(
      'renders Privacy Policy with Account & Data Deletion dialog',
      (tester) async {
        await tester.pumpWidget(
          ProviderScope(
            overrides: [
              authStateProvider.overrideWith(_FakeUnauthNotifier.new),
            ],
            child: const MaterialApp(
              home: LegalScreen(type: LegalDocumentType.privacy),
            ),
          ),
        );

        expect(find.text('Privacy & Prescription Safety'), findsWidgets);
        final deletionButton = find.text('Request Account & Data Deletion');
        await tester.scrollUntilVisible(deletionButton, 300);
        expect(deletionButton, findsOneWidget);

        await tester.tap(deletionButton);
        await tester.pumpAndSettle();

        expect(
          find.textContaining('Ghana Data Protection Act, 2012 (Act 843)'),
          findsWidgets,
        );
        expect(find.text('Email Support'), findsOneWidget);
        expect(find.text('Copy Email'), findsOneWidget);
      },
    );
  });

  group('Router & Registration legal navigation', () {
    testWidgets(
      'allows unauthenticated users to navigate from RegisterScreen to Terms & Privacy',
      (tester) async {
        await tester.pumpWidget(
          ProviderScope(
            overrides: [
              authStateProvider.overrideWith(_FakeUnauthNotifier.new),
            ],
            child: const PharmaLinkApp(),
          ),
        );
        await tester.pumpAndSettle();

        // Starts on LoginScreen when unauthenticated
        expect(find.text('Welcome Back'), findsOneWidget);

        // Navigate to RegisterScreen via Sign Up button
        await tester.ensureVisible(find.text('Sign Up'));
        await tester.tap(find.text('Sign Up'));
        await tester.pumpAndSettle();
        expect(find.text('Create Account'), findsWidgets);

        // Tap Terms of Service in consent RichText
        _tapRichTextSpan(tester, 'Terms of Service');
        await tester.pumpAndSettle();
        expect(find.text('1. What PharmaLink Does'), findsOneWidget);

        // Go back to RegisterScreen and tap Privacy Policy
        await tester.pageBack();
        await tester.pumpAndSettle();
        expect(find.text('Create Account'), findsWidgets);

        _tapRichTextSpan(tester, 'Privacy Policy');
        await tester.pumpAndSettle();
        expect(find.text('1. Information We Collect'), findsOneWidget);
      },
    );
  });

  group('PrescriptionUploadScreen privacy notice', () {
    testWidgets('displays Ghana Act 843 prescription privacy banner', (tester) async {
      await tester.pumpWidget(
        const ProviderScope(
          child: MaterialApp(
            home: PrescriptionUploadScreen(),
          ),
        ),
      );

      expect(
        find.text('Prescription Privacy (Ghana Act 843)'),
        findsOneWidget,
      );
      expect(
        find.text('Read Privacy & Prescription Safety'),
        findsOneWidget,
      );
    });
  });

  group('SettingsScreen legal menu', () {
    testWidgets('displays Terms, Privacy, and Account Deletion options', (
      tester,
    ) async {
      await tester.pumpWidget(
        ProviderScope(
          overrides: [
            authStateProvider.overrideWith(_FakeUnauthNotifier.new),
          ],
          child: const MaterialApp(
            home: SettingsScreen(),
          ),
        ),
      );

      expect(find.text('Account & Legal'), findsOneWidget);
      expect(find.text('Terms of Service'), findsOneWidget);
      expect(find.text('Privacy & Prescription Safety'), findsOneWidget);
      expect(find.text('Request Account & Data Deletion'), findsOneWidget);
    });
  });
}
