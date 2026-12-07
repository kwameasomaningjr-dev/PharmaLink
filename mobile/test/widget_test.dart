import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:pharmalink/core/theme/app_theme.dart';
import 'package:pharmalink/shared/widgets/pharma_button.dart';

void main() {
  testWidgets('PharmaButton displays its label', (tester) async {
    await tester.pumpWidget(
      const MaterialApp(
        home: Scaffold(
          body: PharmaButton(label: 'Continue', onPressed: null),
        ),
      ),
    );

    expect(find.text('Continue'), findsOneWidget);
  });

  test('AppTheme adopts 50/40/10 Off-White, Botanical Sage, and Tomato Red', () {
    expect(AppTheme.primarySage, const Color(0xFF4A6B56));
    expect(AppTheme.tomatoRed, const Color(0xFFE04028));
    expect(AppTheme.canvasOffWhite, const Color(0xFFF7F8F5));

    final light = AppTheme.lightTheme;
    expect(light.scaffoldBackgroundColor, const Color(0xFFF7F8F5));
    expect(light.colorScheme.primary, const Color(0xFF4A6B56));
    expect(light.colorScheme.secondary, const Color(0xFFE04028));
    expect(
      light.filledButtonTheme.style?.backgroundColor?.resolve({}),
      const Color(0xFFE04028),
    );
  });
}
