import 'package:flutter/material.dart';

class AppTheme {
  static TextStyle _inter({
    double? fontSize,
    FontWeight? fontWeight,
    double? letterSpacing,
    double? height,
    Color? color,
  }) =>
      TextStyle(
        fontSize: fontSize,
        fontWeight: fontWeight,
        letterSpacing: letterSpacing,
        height: height,
        color: color,
      );
  // 40% Theme Anchor - Botanical Sage (Brand Primary)
  static const Color primarySage = Color(0xFF4A6B56);
  static const Color primarySageLight = Color(0xFF5D846B);
  static const Color primarySageDark = Color(0xFF385242);
  static const Color primarySageContainer = Color(0xFFE8F0EB);
  static const Color onPrimarySageContainer = Color(0xFF2C4836);

  // Backward-compatible aliases for existing references
  static const Color primaryGreen = primarySage;
  static const Color primaryGreenLight = primarySageLight;
  static const Color primaryGreenDark = primarySageDark;
  static const Color primaryGreenContainer = primarySageContainer;

  // 10% Action / Button Blend Touch - Tomato Red
  static const Color tomatoRed = Color(0xFFE04028);
  static const Color tomatoRedHover = Color(0xFFC9351E);
  static const Color tomatoRedDark = Color(0xFFB22E1A);
  static const Color tomatoRedContainer = Color(0xFFFDF1EE);
  static const Color onTomatoRedContainer = Color(0xFF8D2211);

  // Secondary Colors - Accent & Trust
  static const Color secondaryBlue = Color(0xFF0077B6);
  static const Color secondaryBlueLight = Color(0xFF48CAE4);
  static const Color secondaryBlueDark = Color(0xFF005F8A);
  static const Color secondaryBlueContainer = Color(0xFFE0F2F7);

  // Semantic Colors
  static const Color errorRed = tomatoRed;
  static const Color errorRedContainer = tomatoRedContainer;
  static const Color successGreen = Color(0xFF3D7A54);
  static const Color successGreenContainer = Color(0xFFEFF6F1);
  static const Color warningAmber = Color(0xFFD97706);
  static const Color warningAmberContainer = Color(0xFFFEF3C7);
  static const Color infoBlue = Color(0xFF2563EB);
  static const Color infoBlueContainer = Color(0xFFEFF6FF);

  // 50% Neutral Off-White Canvas & Surfaces
  static const Color neutralWhite = Color(0xFFFFFFFF);
  static const Color canvasOffWhite = Color(0xFFF7F8F5);
  static const Color cardSubtle = Color(0xFFF0F2EB);
  static const Color borderOffWhite = Color(0xFFDFE3D9);
  static const Color dividerOffWhite = Color(0xFFE8ECE2);
  static const Color textMain = Color(0xFF1A221E);
  static const Color textSecondary = Color(0xFF3B4740);
  static const Color textMuted = Color(0xFF475569);
  static const Color textSubtle = Color(0xFF7D8E84);

  static const Color neutral50 = canvasOffWhite;
  static const Color neutral100 = cardSubtle;
  static const Color neutral200 = borderOffWhite;
  static const Color neutral300 = dividerOffWhite;
  static const Color neutral400 = textSubtle;
  static const Color neutral500 = textMuted;
  static const Color neutral600 = Color(0xFF5A665F);
  static const Color neutral700 = textSecondary;
  static const Color neutral800 = Color(0xFF242C27);
  static const Color neutral900 = textMain;
  static const Color neutral950 = Color(0xFF101512);

  // Surface Colors (Light)
  static const Color surfaceLight = Color(0xFFFFFFFF);
  static const Color surfaceVariantLight = cardSubtle;
  static const Color surfaceContainerLight = canvasOffWhite;
  static const Color surfaceContainerHighLight = Color(0xFFE8ECE2);
  static const Color outlineLight = borderOffWhite;
  static const Color outlineVariantLight = dividerOffWhite;
  static const Color onSurfaceLight = textMain;
  static const Color onSurfaceVariantLight = textMuted;
  static const Color onSurfaceDisabledLight = textSubtle;

  // Surface Colors (Dark)
  static const Color canvasDark = Color(0xFF141715);
  static const Color surfaceDark = Color(0xFF1D221F);
  static const Color surfaceVariantDark = Color(0xFF252C28);
  static const Color surfaceContainerDark = Color(0xFF2D3530);
  static const Color surfaceContainerHighDark = Color(0xFF39433D);
  static const Color outlineDark = Color(0xFF4D5952);
  static const Color outlineVariantDark = Color(0xFF333D37);
  static const Color onSurfaceDark = Color(0xFFF3F5F2);
  static const Color onSurfaceVariantDark = Color(0xFFBAC5BE);
  static const Color onSurfaceDisabledDark = Color(0xFF7D8E84);

  // Shadows
  static const List<BoxShadow> elevation1 = [
    BoxShadow(
      color: Color(0x14000000),
      offset: Offset(0, 1),
      blurRadius: 2,
    ),
  ];

  static const List<BoxShadow> elevation2 = [
    BoxShadow(
      color: Color(0x14000000),
      offset: Offset(0, 2),
      blurRadius: 4,
    ),
  ];

  static const List<BoxShadow> elevation3 = [
    BoxShadow(
      color: Color(0x14000000),
      offset: Offset(0, 4),
      blurRadius: 8,
    ),
  ];

  static const List<BoxShadow> elevation4 = [
    BoxShadow(
      color: Color(0x14000000),
      offset: Offset(0, 8),
      blurRadius: 16,
    ),
  ];

  // Typography
  static TextTheme _textTheme(ColorScheme colorScheme) => ThemeData.light().textTheme.copyWith(
        displayLarge: _inter(
          fontSize: 57,
          fontWeight: FontWeight.w400,
          letterSpacing: -0.25,
          color: colorScheme.onSurface,
        ),
        displayMedium: _inter(
          fontSize: 45,
          fontWeight: FontWeight.w400,
          letterSpacing: 0,
          color: colorScheme.onSurface,
        ),
        displaySmall: _inter(
          fontSize: 36,
          fontWeight: FontWeight.w400,
          letterSpacing: 0,
          color: colorScheme.onSurface,
        ),
        headlineLarge: _inter(
          fontSize: 32,
          fontWeight: FontWeight.w600,
          letterSpacing: 0,
          color: colorScheme.onSurface,
        ),
        headlineMedium: _inter(
          fontSize: 28,
          fontWeight: FontWeight.w600,
          letterSpacing: 0,
          color: colorScheme.onSurface,
        ),
        headlineSmall: _inter(
          fontSize: 24,
          fontWeight: FontWeight.w600,
          letterSpacing: 0,
          color: colorScheme.onSurface,
        ),
        titleLarge: _inter(
          fontSize: 22,
          fontWeight: FontWeight.w500,
          letterSpacing: 0,
          color: colorScheme.onSurface,
        ),
        titleMedium: _inter(
          fontSize: 16,
          fontWeight: FontWeight.w500,
          letterSpacing: 0.15,
          color: colorScheme.onSurface,
        ),
        titleSmall: _inter(
          fontSize: 14,
          fontWeight: FontWeight.w500,
          letterSpacing: 0.1,
          color: colorScheme.onSurface,
        ),
        bodyLarge: _inter(
          fontSize: 16,
          fontWeight: FontWeight.w400,
          letterSpacing: 0.5,
          color: colorScheme.onSurface,
        ),
        bodyMedium: _inter(
          fontSize: 14,
          fontWeight: FontWeight.w400,
          letterSpacing: 0.25,
          color: colorScheme.onSurfaceVariant,
        ),
        bodySmall: _inter(
          fontSize: 12,
          fontWeight: FontWeight.w400,
          letterSpacing: 0.4,
          color: colorScheme.onSurfaceVariant,
        ),
        labelLarge: _inter(
          fontSize: 14,
          fontWeight: FontWeight.w500,
          letterSpacing: 0.1,
          color: colorScheme.onSurface,
        ),
        labelMedium: _inter(
          fontSize: 12,
          fontWeight: FontWeight.w500,
          letterSpacing: 0.5,
          color: colorScheme.onSurface,
        ),
        labelSmall: _inter(
          fontSize: 11,
          fontWeight: FontWeight.w500,
          letterSpacing: 0.5,
          color: colorScheme.onSurface,
        ),
      );

  // Light Theme (cached to avoid rebuilding 80+ TextStyles on every widget rebuild)
  static final ThemeData lightTheme = _buildLightTheme();

  static ThemeData _buildLightTheme() {
    final colorScheme = const ColorScheme.light(
      primary: primarySage,
      onPrimary: neutralWhite,
      primaryContainer: primarySageContainer,
      onPrimaryContainer: onPrimarySageContainer,
      secondary: tomatoRed,
      onSecondary: neutralWhite,
      secondaryContainer: tomatoRedContainer,
      onSecondaryContainer: onTomatoRedContainer,
      tertiary: infoBlue,
      onTertiary: neutralWhite,
      tertiaryContainer: infoBlueContainer,
      onTertiaryContainer: infoBlue,
      error: errorRed,
      onError: neutralWhite,
      errorContainer: errorRedContainer,
      onErrorContainer: errorRed,
      surface: surfaceLight,
      onSurface: onSurfaceLight,
      surfaceContainerHighest: surfaceContainerHighLight,
      onSurfaceVariant: onSurfaceVariantLight,
      outline: outlineLight,
      outlineVariant: outlineVariantLight,
      shadow: Colors.black,
      scrim: Colors.black,
      inverseSurface: surfaceDark,
      onInverseSurface: onSurfaceDark,
      inversePrimary: primarySageLight,
    );

    return ThemeData(
      useMaterial3: true,
      colorScheme: colorScheme,
      textTheme: _textTheme(colorScheme),
      scaffoldBackgroundColor: canvasOffWhite,
      canvasColor: canvasOffWhite,
      cardColor: surfaceLight,
      dividerColor: outlineVariantLight,
      splashColor: primarySage.withValues(alpha: 0.12),
      highlightColor: primarySage.withValues(alpha: 0.08),
      hoverColor: primarySage.withValues(alpha: 0.04),
      focusColor: primarySage.withValues(alpha: 0.12),
      shadowColor: Colors.black,

      // AppBar Theme
      appBarTheme: AppBarTheme(
        backgroundColor: surfaceLight,
        foregroundColor: onSurfaceLight,
        elevation: 0,
        surfaceTintColor: Colors.transparent,
        centerTitle: true,
        titleTextStyle: _inter(
          fontSize: 20,
          fontWeight: FontWeight.w600,
          color: onSurfaceLight,
        ),
        iconTheme: const IconThemeData(
          color: onSurfaceLight,
          size: 24,
        ),
        actionsIconTheme: const IconThemeData(
          color: onSurfaceLight,
          size: 24,
        ),
      ),

      // Bottom Navigation Bar Theme
      bottomNavigationBarTheme: BottomNavigationBarThemeData(
        backgroundColor: surfaceLight,
        selectedItemColor: primaryGreen,
        unselectedItemColor: onSurfaceVariantLight,
        type: BottomNavigationBarType.fixed,
        elevation: 8,
        selectedLabelStyle: _inter(
          fontSize: 12,
          fontWeight: FontWeight.w500,
        ),
        unselectedLabelStyle: _inter(
          fontSize: 12,
          fontWeight: FontWeight.w400,
        ),
        showSelectedLabels: true,
        showUnselectedLabels: true,
      ),

      // Navigation Bar Theme (Material 3)
      navigationBarTheme: NavigationBarThemeData(
        backgroundColor: surfaceLight,
        indicatorColor: primaryGreenContainer,
        labelTextStyle: WidgetStateProperty.resolveWith<TextStyle>((states) {
          if (states.contains(WidgetState.selected)) {
            return _inter(
              fontSize: 12,
              fontWeight: FontWeight.w500,
              color: primaryGreen,
            );
          }
          return _inter(
            fontSize: 12,
            fontWeight: FontWeight.w400,
            color: onSurfaceVariantLight,
          );
        }),
        iconTheme: WidgetStateProperty.resolveWith<IconThemeData>((states) {
          if (states.contains(WidgetState.selected)) {
            return const IconThemeData(color: primaryGreen, size: 24);
          }
          return const IconThemeData(color: onSurfaceVariantLight, size: 24);
        }),
        height: 72,
        elevation: 8,
        surfaceTintColor: Colors.transparent,
      ),

      // Card Theme
      cardTheme: CardThemeData(
        color: surfaceLight,
        surfaceTintColor: Colors.transparent,
        elevation: 0,
        shadowColor: Colors.black,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(16),
          side: BorderSide(color: outlineVariantLight, width: 1),
        ),
        margin: const EdgeInsets.all(8),
      ),

      // Elevated Button Theme (Tomato Red 10% Action)
      elevatedButtonTheme: ElevatedButtonThemeData(
        style: ElevatedButton.styleFrom(
          backgroundColor: tomatoRed,
          foregroundColor: neutralWhite,
          disabledBackgroundColor: onSurfaceDisabledLight.withValues(alpha: 0.12),
          disabledForegroundColor: onSurfaceDisabledLight,
          elevation: 0,
          shadowColor: Colors.transparent,
          padding: const EdgeInsets.symmetric(horizontal: 24, vertical: 14),
          minimumSize: const Size(88, 48),
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(12),
          ),
          textStyle: _inter(
            fontSize: 14,
            fontWeight: FontWeight.w600,
            letterSpacing: 0.1,
          ),
        ).copyWith(
          overlayColor: WidgetStateProperty.resolveWith<Color>((states) {
            if (states.contains(WidgetState.pressed)) {
              return tomatoRedDark.withValues(alpha: 0.16);
            }
            if (states.contains(WidgetState.hovered)) {
              return tomatoRedHover.withValues(alpha: 0.10);
            }
            if (states.contains(WidgetState.focused)) {
              return tomatoRed.withValues(alpha: 0.14);
            }
            return Colors.transparent;
          }),
        ),
      ),

      // Filled Button Theme (Tomato Red 10% Action)
      filledButtonTheme: FilledButtonThemeData(
        style: FilledButton.styleFrom(
          backgroundColor: tomatoRed,
          foregroundColor: neutralWhite,
          disabledBackgroundColor: onSurfaceDisabledLight.withValues(alpha: 0.12),
          disabledForegroundColor: onSurfaceDisabledLight,
          padding: const EdgeInsets.symmetric(horizontal: 24, vertical: 14),
          minimumSize: const Size(88, 48),
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(12),
          ),
          textStyle: _inter(
            fontSize: 14,
            fontWeight: FontWeight.w600,
            letterSpacing: 0.1,
          ),
        ),
      ),

      // Outlined Button Theme (Botanical Sage 40% Anchor)
      outlinedButtonTheme: OutlinedButtonThemeData(
        style: OutlinedButton.styleFrom(
          foregroundColor: primarySage,
          disabledForegroundColor: onSurfaceDisabledLight,
          side: const BorderSide(color: primarySage, width: 1.5),
          padding: const EdgeInsets.symmetric(horizontal: 24, vertical: 14),
          minimumSize: const Size(88, 48),
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(12),
          ),
          textStyle: _inter(
            fontSize: 14,
            fontWeight: FontWeight.w600,
            letterSpacing: 0.1,
          ),
        ).copyWith(
          overlayColor: WidgetStateProperty.resolveWith<Color>((states) {
            if (states.contains(WidgetState.pressed)) {
              return primarySage.withValues(alpha: 0.12);
            }
            if (states.contains(WidgetState.hovered)) {
              return primarySage.withValues(alpha: 0.08);
            }
            if (states.contains(WidgetState.focused)) {
              return primarySage.withValues(alpha: 0.12);
            }
            return Colors.transparent;
          }),
        ),
      ),

      // Text Button Theme (Botanical Sage 40% Anchor)
      textButtonTheme: TextButtonThemeData(
        style: TextButton.styleFrom(
          foregroundColor: primarySage,
          disabledForegroundColor: onSurfaceDisabledLight,
          padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
          minimumSize: const Size(64, 40),
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(12),
          ),
          textStyle: _inter(
            fontSize: 14,
            fontWeight: FontWeight.w600,
            letterSpacing: 0.1,
          ),
        ).copyWith(
          overlayColor: WidgetStateProperty.resolveWith<Color>((states) {
            if (states.contains(WidgetState.pressed)) {
              return primarySage.withValues(alpha: 0.12);
            }
            if (states.contains(WidgetState.hovered)) {
              return primarySage.withValues(alpha: 0.08);
            }
            if (states.contains(WidgetState.focused)) {
              return primarySage.withValues(alpha: 0.12);
            }
            return Colors.transparent;
          }),
        ),
      ),

      // Input Decoration Theme
      inputDecorationTheme: InputDecorationTheme(
        filled: true,
        fillColor: surfaceVariantLight,
        contentPadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 16),
        border: OutlineInputBorder(
          borderRadius: BorderRadius.circular(12),
          borderSide: BorderSide(color: outlineVariantLight, width: 1),
        ),
        enabledBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(12),
          borderSide: BorderSide(color: outlineVariantLight, width: 1),
        ),
        focusedBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(12),
          borderSide: const BorderSide(color: primaryGreen, width: 2),
        ),
        errorBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(12),
          borderSide: const BorderSide(color: errorRed, width: 1),
        ),
        focusedErrorBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(12),
          borderSide: const BorderSide(color: errorRed, width: 2),
        ),
        disabledBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(12),
          borderSide: BorderSide(color: outlineVariantLight.withValues(alpha: 0.5), width: 1),
        ),
        labelStyle: _inter(
          fontSize: 14,
          fontWeight: FontWeight.w400,
          color: onSurfaceVariantLight,
        ),
        hintStyle: _inter(
          fontSize: 14,
          fontWeight: FontWeight.w400,
          color: onSurfaceDisabledLight,
        ),
        errorStyle: _inter(
          fontSize: 12,
          fontWeight: FontWeight.w400,
          color: errorRed,
        ),
        helperStyle: _inter(
          fontSize: 12,
          fontWeight: FontWeight.w400,
          color: onSurfaceVariantLight,
        ),
        prefixIconColor: WidgetStateColor.resolveWith((states) {
          if (states.contains(WidgetState.focused)) return primaryGreen;
          return onSurfaceDisabledLight;
        }),
        suffixIconColor: WidgetStateColor.resolveWith((states) {
          if (states.contains(WidgetState.focused)) return primaryGreen;
          return onSurfaceDisabledLight;
        }),
        floatingLabelStyle: _inter(
          fontSize: 14,
          fontWeight: FontWeight.w500,
          color: primaryGreen,
        ),
        floatingLabelAlignment: FloatingLabelAlignment.start,
      ),

      // Chip Theme
      chipTheme: ChipThemeData(
        backgroundColor: surfaceVariantLight,
        disabledColor: surfaceVariantLight.withValues(alpha: 0.5),
        selectedColor: primaryGreenContainer,
        secondarySelectedColor: secondaryBlueContainer,
        padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
        labelStyle: _inter(
          fontSize: 13,
          fontWeight: FontWeight.w500,
          color: onSurfaceLight,
        ),
        secondaryLabelStyle: _inter(
          fontSize: 13,
          fontWeight: FontWeight.w500,
          color: neutralWhite,
        ),
        brightness: Brightness.light,
        elevation: 0,
        pressElevation: 0,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(20),
          side: BorderSide(color: outlineVariantLight, width: 1),
        ),
        side: BorderSide(color: outlineVariantLight, width: 1),
      ),

      // Dialog Theme
      dialogTheme: DialogThemeData(
        backgroundColor: surfaceLight,
        surfaceTintColor: Colors.transparent,
        elevation: 8,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(20),
        ),
        titleTextStyle: _inter(
          fontSize: 20,
          fontWeight: FontWeight.w600,
          color: onSurfaceLight,
        ),
        contentTextStyle: _inter(
          fontSize: 16,
          fontWeight: FontWeight.w400,
          color: onSurfaceVariantLight,
        ),
      ),

      // Bottom Sheet Theme
      bottomSheetTheme: BottomSheetThemeData(
        backgroundColor: surfaceLight,
        surfaceTintColor: Colors.transparent,
        elevation: 8,
        shape: const RoundedRectangleBorder(
          borderRadius: BorderRadius.vertical(top: Radius.circular(20)),
        ),
        modalBackgroundColor: surfaceLight,
        dragHandleColor: onSurfaceDisabledLight,
        showDragHandle: true,
      ),

      // Snack Bar Theme
      snackBarTheme: SnackBarThemeData(
        backgroundColor: neutral900,
        contentTextStyle: _inter(
          fontSize: 14,
          fontWeight: FontWeight.w400,
          color: neutralWhite,
        ),
        actionTextColor: primaryGreenLight,
        behavior: SnackBarBehavior.floating,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(12),
        ),
        elevation: 4,
      ),

      // Tab Bar Theme
      tabBarTheme: TabBarThemeData(
        labelColor: primaryGreen,
        unselectedLabelColor: onSurfaceVariantLight,
        indicatorColor: primaryGreen,
        indicatorSize: TabBarIndicatorSize.label,
        dividerColor: Colors.transparent,
        labelStyle: _inter(
          fontSize: 14,
          fontWeight: FontWeight.w600,
        ),
        unselectedLabelStyle: _inter(
          fontSize: 14,
          fontWeight: FontWeight.w400,
        ),
        overlayColor: WidgetStateProperty.resolveWith<Color>((states) {
          if (states.contains(WidgetState.pressed)) {
            return primaryGreen.withValues(alpha: 0.12);
            }
            if (states.contains(WidgetState.hovered)) {
              return primaryGreen.withValues(alpha: 0.08);
            }
            if (states.contains(WidgetState.focused)) {
              return primaryGreen.withValues(alpha: 0.12);
            }
            return Colors.transparent;
        }),
      ),

      // List Tile Theme
      listTileTheme: ListTileThemeData(
        contentPadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
        titleTextStyle: _inter(
          fontSize: 16,
          fontWeight: FontWeight.w500,
          color: onSurfaceLight,
        ),
        subtitleTextStyle: _inter(
          fontSize: 14,
          fontWeight: FontWeight.w400,
          color: onSurfaceVariantLight,
        ),
        leadingAndTrailingTextStyle: _inter(
          fontSize: 14,
          fontWeight: FontWeight.w400,
          color: onSurfaceVariantLight,
        ),
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(12),
        ),
        tileColor: Colors.transparent,
        selectedTileColor: primaryGreenContainer,
        iconColor: onSurfaceVariantLight,
        textColor: onSurfaceLight,
      ),

      // Divider Theme
      dividerTheme: DividerThemeData(
        color: outlineVariantLight,
        thickness: 1,
        space: 1,
        indent: 16,
        endIndent: 16,
      ),

      // Progress Indicator Theme
      progressIndicatorTheme: ProgressIndicatorThemeData(
        color: primaryGreen,
        linearTrackColor: primaryGreenContainer,
        circularTrackColor: primaryGreenContainer,
      ),

      // Slider Theme
      sliderTheme: SliderThemeData(
        activeTrackColor: primaryGreen,
        inactiveTrackColor: primaryGreenContainer,
        thumbColor: primaryGreen,
        overlayColor: primaryGreen.withValues(alpha: 0.12),
        valueIndicatorColor: primaryGreen,
        valueIndicatorTextStyle: _inter(
          fontSize: 12,
          fontWeight: FontWeight.w500,
          color: neutralWhite,
        ),
        trackHeight: 4,
        thumbShape: const RoundSliderThumbShape(enabledThumbRadius: 10),
        overlayShape: const RoundSliderOverlayShape(overlayRadius: 20),
      ),

      // Switch Theme
      switchTheme: SwitchThemeData(
        thumbColor: WidgetStateProperty.resolveWith<Color>((states) {
          if (states.contains(WidgetState.selected)) return primaryGreen;
          return neutral400;
        }),
        trackColor: WidgetStateProperty.resolveWith<Color>((states) {
          if (states.contains(WidgetState.selected)) return primaryGreenContainer;
          return neutral300;
        }),
        overlayColor: WidgetStateProperty.resolveWith<Color>((states) {
          if (states.contains(WidgetState.selected)) {
            return primaryGreen.withValues(alpha: 0.12);
          }
          return neutral400.withValues(alpha: 0.12);
        }),
        trackOutlineColor: WidgetStateProperty.resolveWith<Color?>((states) {
          return null;
        }),
      ),

      // Checkbox Theme
      checkboxTheme: CheckboxThemeData(
        fillColor: WidgetStateProperty.resolveWith<Color>((states) {
          if (states.contains(WidgetState.selected)) return primaryGreen;
          return Colors.transparent;
        }),
        checkColor: WidgetStateProperty.all(neutralWhite),
        side: const BorderSide(color: outlineLight, width: 2),
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(4),
        ),
        overlayColor: WidgetStateProperty.resolveWith<Color>((states) {
          if (states.contains(WidgetState.pressed)) {
            return primaryGreen.withValues(alpha: 0.12);
          }
          if (states.contains(WidgetState.hovered)) {
            return primaryGreen.withValues(alpha: 0.08);
          }
          if (states.contains(WidgetState.focused)) {
            return primaryGreen.withValues(alpha: 0.12);
          }
          return Colors.transparent;
        }),
        materialTapTargetSize: MaterialTapTargetSize.shrinkWrap,
        visualDensity: VisualDensity.compact,
      ),

      // Radio Theme
      radioTheme: RadioThemeData(
        fillColor: WidgetStateProperty.resolveWith<Color>((states) {
          if (states.contains(WidgetState.selected)) return primaryGreen;
          return outlineLight;
        }),
        overlayColor: WidgetStateProperty.resolveWith<Color>((states) {
          if (states.contains(WidgetState.pressed)) {
            return primaryGreen.withValues(alpha: 0.12);
          }
          if (states.contains(WidgetState.hovered)) {
            return primaryGreen.withValues(alpha: 0.08);
          }
          if (states.contains(WidgetState.focused)) {
            return primaryGreen.withValues(alpha: 0.12);
          }
          return Colors.transparent;
        }),
        materialTapTargetSize: MaterialTapTargetSize.shrinkWrap,
        visualDensity: VisualDensity.compact,
      ),

      // Tooltip Theme
      tooltipTheme: TooltipThemeData(
        decoration: BoxDecoration(
          color: neutral900,
          borderRadius: BorderRadius.circular(8),
        ),
        textStyle: _inter(
          fontSize: 12,
          fontWeight: FontWeight.w400,
          color: neutralWhite,
        ),
        padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
        verticalOffset: 8,
        preferBelow: true,
      ),

      // Time Picker Theme
      timePickerTheme: TimePickerThemeData(
        backgroundColor: surfaceLight,
        hourMinuteTextColor: onSurfaceLight,
        hourMinuteColor: primaryGreenContainer,
        dayPeriodTextColor: onSurfaceVariantLight,
        dayPeriodColor: surfaceVariantLight,
        dialHandColor: primaryGreen,
        dialBackgroundColor: primaryGreenContainer,
        entryModeIconColor: primaryGreen,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(20),
        ),
      ),

      // Date Picker Theme
      datePickerTheme: DatePickerThemeData(
        backgroundColor: surfaceLight,
        surfaceTintColor: Colors.transparent,
        headerBackgroundColor: primaryGreen,
        headerForegroundColor: neutralWhite,
        headerHeadlineStyle: _inter(
          fontSize: 24,
          fontWeight: FontWeight.w600,
          color: neutralWhite,
        ),
        headerHelpStyle: _inter(
          fontSize: 14,
          fontWeight: FontWeight.w400,
          color: neutralWhite.withValues(alpha: 0.8),
        ),
        weekdayStyle: _inter(
          fontSize: 12,
          fontWeight: FontWeight.w500,
          color: onSurfaceVariantLight,
        ),
        dayStyle: _inter(
          fontSize: 16,
          fontWeight: FontWeight.w400,
          color: onSurfaceLight,
        ),
        dayForegroundColor: WidgetStateProperty.resolveWith<Color>((states) {
          if (states.contains(WidgetState.selected)) return neutralWhite;
          if (states.contains(WidgetState.disabled)) return onSurfaceDisabledLight;
          return onSurfaceLight;
        }),
        dayBackgroundColor: WidgetStateProperty.resolveWith<Color>((states) {
          if (states.contains(WidgetState.selected)) return primaryGreen;
          if (states.contains(WidgetState.pressed)) return primaryGreenContainer;
          if (states.contains(WidgetState.hovered)) return primaryGreenContainer;
          return Colors.transparent;
        }),
        dayOverlayColor: WidgetStateProperty.resolveWith<Color>((states) {
          if (states.contains(WidgetState.pressed)) {
            return primaryGreen.withValues(alpha: 0.12);
          }
          if (states.contains(WidgetState.hovered)) {
            return primaryGreen.withValues(alpha: 0.08);
          }
          return Colors.transparent;
        }),
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(20),
        ),
        rangePickerHeaderBackgroundColor: primaryGreenContainer,
        rangePickerHeaderForegroundColor: primaryGreenDark,
      ),

      // Navigation Drawer Theme
      navigationDrawerTheme: NavigationDrawerThemeData(
        backgroundColor: surfaceLight,
        surfaceTintColor: Colors.transparent,
        elevation: 8,
        labelTextStyle: WidgetStateProperty.resolveWith<TextStyle>((states) {
          if (states.contains(WidgetState.selected)) {
            return _inter(
              fontSize: 14,
              fontWeight: FontWeight.w500,
              color: primaryGreen,
            );
          }
          return _inter(
            fontSize: 14,
            fontWeight: FontWeight.w400,
            color: onSurfaceVariantLight,
          );
        }),
        iconTheme: WidgetStateProperty.resolveWith<IconThemeData>((states) {
          if (states.contains(WidgetState.selected)) {
            return const IconThemeData(color: primaryGreen, size: 24);
          }
          return const IconThemeData(color: onSurfaceVariantLight, size: 24);
        }),
      ),

      // Search Bar Theme
      searchBarTheme: SearchBarThemeData(
        backgroundColor: WidgetStateProperty.all(surfaceVariantLight),
        elevation: WidgetStateProperty.all(0),
        shadowColor: WidgetStateProperty.all(Colors.transparent),
        surfaceTintColor: WidgetStateProperty.all(Colors.transparent),
        padding: WidgetStateProperty.all(
          const EdgeInsets.symmetric(horizontal: 16),
        ),
        shape: WidgetStateProperty.all(
          RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
        ),
        side: WidgetStateProperty.all(
          BorderSide(color: outlineVariantLight, width: 1),
        ),
        hintStyle: WidgetStateProperty.all(
          _inter(
            fontSize: 16,
            fontWeight: FontWeight.w400,
            color: onSurfaceDisabledLight,
          ),
        ),
        textStyle: WidgetStateProperty.all(
          _inter(
            fontSize: 16,
            fontWeight: FontWeight.w400,
            color: onSurfaceLight,
          ),
        ),
      ),

      // Search View Theme
      searchViewTheme: SearchViewThemeData(
        backgroundColor: surfaceLight,
        elevation: 8,
        headerHintStyle: _inter(
          fontSize: 16,
          fontWeight: FontWeight.w400,
          color: onSurfaceDisabledLight,
        ),
        dividerColor: outlineVariantLight,
      ),
    );
  }

  // Dark Theme (cached to avoid rebuilding 80+ TextStyles on every widget rebuild)
  static final ThemeData darkTheme = _buildDarkTheme();

  static ThemeData _buildDarkTheme() {
    final colorScheme = const ColorScheme.dark(
      primary: primarySageLight,
      onPrimary: neutral950,
      primaryContainer: primarySageDark,
      onPrimaryContainer: primarySageContainer,
      secondary: tomatoRed,
      onSecondary: neutralWhite,
      secondaryContainer: tomatoRedDark,
      onSecondaryContainer: tomatoRedContainer,
      tertiary: infoBlue,
      onTertiary: neutralWhite,
      tertiaryContainer: infoBlueContainer,
      onTertiaryContainer: infoBlue,
      error: errorRed,
      onError: neutralWhite,
      errorContainer: errorRedContainer,
      onErrorContainer: errorRed,
      surface: surfaceDark,
      onSurface: onSurfaceDark,
      surfaceContainerHighest: surfaceContainerHighDark,
      onSurfaceVariant: onSurfaceVariantDark,
      outline: outlineDark,
      outlineVariant: outlineVariantDark,
      shadow: Colors.black,
      scrim: Colors.black,
      inverseSurface: surfaceLight,
      onInverseSurface: onSurfaceLight,
      inversePrimary: primarySage,
    );

    return ThemeData(
      useMaterial3: true,
      colorScheme: colorScheme,
      textTheme: _textTheme(colorScheme),
      scaffoldBackgroundColor: canvasDark,
      canvasColor: canvasDark,
      cardColor: surfaceDark,
      dividerColor: outlineVariantDark,
      splashColor: primarySageLight.withValues(alpha: 0.12),
      highlightColor: primarySageLight.withValues(alpha: 0.08),
      hoverColor: primarySageLight.withValues(alpha: 0.04),
      focusColor: primarySageLight.withValues(alpha: 0.12),
      shadowColor: Colors.black,

      // AppBar Theme
      appBarTheme: AppBarTheme(
        backgroundColor: surfaceDark,
        foregroundColor: onSurfaceDark,
        elevation: 0,
        surfaceTintColor: Colors.transparent,
        centerTitle: true,
        titleTextStyle: _inter(
          fontSize: 20,
          fontWeight: FontWeight.w600,
          color: onSurfaceDark,
        ),
        iconTheme: const IconThemeData(
          color: onSurfaceDark,
          size: 24,
        ),
        actionsIconTheme: const IconThemeData(
          color: onSurfaceDark,
          size: 24,
        ),
      ),

      // Bottom Navigation Bar Theme
      bottomNavigationBarTheme: BottomNavigationBarThemeData(
        backgroundColor: surfaceDark,
        selectedItemColor: primaryGreenLight,
        unselectedItemColor: onSurfaceVariantDark,
        type: BottomNavigationBarType.fixed,
        elevation: 8,
        selectedLabelStyle: _inter(
          fontSize: 12,
          fontWeight: FontWeight.w500,
        ),
        unselectedLabelStyle: _inter(
          fontSize: 12,
          fontWeight: FontWeight.w400,
        ),
        showSelectedLabels: true,
        showUnselectedLabels: true,
      ),

      // Navigation Bar Theme (Material 3)
      navigationBarTheme: NavigationBarThemeData(
        backgroundColor: surfaceDark,
        indicatorColor: primaryGreenDark,
        labelTextStyle: WidgetStateProperty.resolveWith<TextStyle>((states) {
          if (states.contains(WidgetState.selected)) {
            return _inter(
              fontSize: 12,
              fontWeight: FontWeight.w500,
              color: primaryGreenLight,
            );
          }
          return _inter(
            fontSize: 12,
            fontWeight: FontWeight.w400,
            color: onSurfaceVariantDark,
          );
        }),
        iconTheme: WidgetStateProperty.resolveWith<IconThemeData>((states) {
          if (states.contains(WidgetState.selected)) {
            return const IconThemeData(color: primaryGreenLight, size: 24);
          }
          return const IconThemeData(color: onSurfaceVariantDark, size: 24);
        }),
        height: 72,
        elevation: 8,
        surfaceTintColor: Colors.transparent,
      ),

      // Card Theme
      cardTheme: CardThemeData(
        color: surfaceDark,
        surfaceTintColor: Colors.transparent,
        elevation: 0,
        shadowColor: Colors.black,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(16),
          side: BorderSide(color: outlineVariantDark, width: 1),
        ),
        margin: const EdgeInsets.all(8),
      ),

      // Elevated Button Theme (Tomato Red 10% Action)
      elevatedButtonTheme: ElevatedButtonThemeData(
        style: ElevatedButton.styleFrom(
          backgroundColor: tomatoRed,
          foregroundColor: neutralWhite,
          disabledBackgroundColor: onSurfaceDisabledDark.withValues(alpha: 0.12),
          disabledForegroundColor: onSurfaceDisabledDark,
          elevation: 0,
          shadowColor: Colors.transparent,
          padding: const EdgeInsets.symmetric(horizontal: 24, vertical: 14),
          minimumSize: const Size(88, 48),
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(12),
          ),
          textStyle: _inter(
            fontSize: 14,
            fontWeight: FontWeight.w600,
            letterSpacing: 0.1,
          ),
        ).copyWith(
          overlayColor: WidgetStateProperty.resolveWith<Color>((states) {
            if (states.contains(WidgetState.pressed)) {
              return tomatoRedDark.withValues(alpha: 0.20);
            }
            if (states.contains(WidgetState.hovered)) {
              return tomatoRedHover.withValues(alpha: 0.12);
            }
            if (states.contains(WidgetState.focused)) {
              return tomatoRed.withValues(alpha: 0.18);
            }
            return Colors.transparent;
          }),
        ),
      ),

      // Filled Button Theme (Tomato Red 10% Action)
      filledButtonTheme: FilledButtonThemeData(
        style: FilledButton.styleFrom(
          backgroundColor: tomatoRed,
          foregroundColor: neutralWhite,
          disabledBackgroundColor: onSurfaceDisabledDark.withValues(alpha: 0.12),
          disabledForegroundColor: onSurfaceDisabledDark,
          padding: const EdgeInsets.symmetric(horizontal: 24, vertical: 14),
          minimumSize: const Size(88, 48),
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(12),
          ),
          textStyle: _inter(
            fontSize: 14,
            fontWeight: FontWeight.w600,
            letterSpacing: 0.1,
          ),
        ),
      ),

      // Outlined Button Theme (Botanical Sage Light Anchor)
      outlinedButtonTheme: OutlinedButtonThemeData(
        style: OutlinedButton.styleFrom(
          foregroundColor: primarySageLight,
          disabledForegroundColor: onSurfaceDisabledDark,
          side: const BorderSide(color: primarySageLight, width: 1.5),
          padding: const EdgeInsets.symmetric(horizontal: 24, vertical: 14),
          minimumSize: const Size(88, 48),
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(12),
          ),
          textStyle: _inter(
            fontSize: 14,
            fontWeight: FontWeight.w600,
            letterSpacing: 0.1,
          ),
        ).copyWith(
          overlayColor: WidgetStateProperty.resolveWith<Color>((states) {
            if (states.contains(WidgetState.pressed)) {
              return primarySageLight.withValues(alpha: 0.12);
            }
            if (states.contains(WidgetState.hovered)) {
              return primarySageLight.withValues(alpha: 0.08);
            }
            if (states.contains(WidgetState.focused)) {
              return primarySageLight.withValues(alpha: 0.12);
            }
            return Colors.transparent;
          }),
        ),
      ),

      // Text Button Theme (Botanical Sage Light Anchor)
      textButtonTheme: TextButtonThemeData(
        style: TextButton.styleFrom(
          foregroundColor: primarySageLight,
          disabledForegroundColor: onSurfaceDisabledDark,
          padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
          minimumSize: const Size(64, 40),
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(12),
          ),
          textStyle: _inter(
            fontSize: 14,
            fontWeight: FontWeight.w600,
            letterSpacing: 0.1,
          ),
        ).copyWith(
          overlayColor: WidgetStateProperty.resolveWith<Color>((states) {
            if (states.contains(WidgetState.pressed)) {
              return primarySageLight.withValues(alpha: 0.12);
            }
            if (states.contains(WidgetState.hovered)) {
              return primarySageLight.withValues(alpha: 0.08);
            }
            if (states.contains(WidgetState.focused)) {
              return primarySageLight.withValues(alpha: 0.12);
            }
            return Colors.transparent;
          }),
        ),
      ),

      // Input Decoration Theme
      inputDecorationTheme: InputDecorationTheme(
        filled: true,
        fillColor: surfaceVariantDark,
        contentPadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 16),
        border: OutlineInputBorder(
          borderRadius: BorderRadius.circular(12),
          borderSide: BorderSide(color: outlineVariantDark, width: 1),
        ),
        enabledBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(12),
          borderSide: BorderSide(color: outlineVariantDark, width: 1),
        ),
        focusedBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(12),
          borderSide: const BorderSide(color: primaryGreenLight, width: 2),
        ),
        errorBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(12),
          borderSide: const BorderSide(color: errorRed, width: 1),
        ),
        focusedErrorBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(12),
          borderSide: const BorderSide(color: errorRed, width: 2),
        ),
        disabledBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(12),
          borderSide: BorderSide(color: outlineVariantDark.withValues(alpha: 0.5), width: 1),
        ),
        labelStyle: _inter(
          fontSize: 14,
          fontWeight: FontWeight.w400,
          color: onSurfaceVariantDark,
        ),
        hintStyle: _inter(
          fontSize: 14,
          fontWeight: FontWeight.w400,
          color: onSurfaceDisabledDark,
        ),
        errorStyle: _inter(
          fontSize: 12,
          fontWeight: FontWeight.w400,
          color: errorRed,
        ),
        helperStyle: _inter(
          fontSize: 12,
          fontWeight: FontWeight.w400,
          color: onSurfaceVariantDark,
        ),
        prefixIconColor: WidgetStateColor.resolveWith((states) {
          if (states.contains(WidgetState.focused)) return primaryGreenLight;
          return onSurfaceDisabledDark;
        }),
        suffixIconColor: WidgetStateColor.resolveWith((states) {
          if (states.contains(WidgetState.focused)) return primaryGreenLight;
          return onSurfaceDisabledDark;
        }),
        floatingLabelStyle: _inter(
          fontSize: 14,
          fontWeight: FontWeight.w500,
          color: primaryGreenLight,
        ),
        floatingLabelAlignment: FloatingLabelAlignment.start,
      ),

      // Chip Theme
      chipTheme: ChipThemeData(
        backgroundColor: surfaceVariantDark,
        disabledColor: surfaceVariantDark.withValues(alpha: 0.5),
        selectedColor: primaryGreenDark,
        secondarySelectedColor: secondaryBlueDark,
        padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
        labelStyle: _inter(
          fontSize: 13,
          fontWeight: FontWeight.w500,
          color: onSurfaceDark,
        ),
        secondaryLabelStyle: _inter(
          fontSize: 13,
          fontWeight: FontWeight.w500,
          color: neutralWhite,
        ),
        brightness: Brightness.dark,
        elevation: 0,
        pressElevation: 0,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(20),
          side: BorderSide(color: outlineVariantDark, width: 1),
        ),
        side: BorderSide(color: outlineVariantDark, width: 1),
      ),

      // Dialog Theme
      dialogTheme: DialogThemeData(
        backgroundColor: surfaceDark,
        surfaceTintColor: Colors.transparent,
        elevation: 8,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(20),
        ),
        titleTextStyle: _inter(
          fontSize: 20,
          fontWeight: FontWeight.w600,
          color: onSurfaceDark,
        ),
        contentTextStyle: _inter(
          fontSize: 16,
          fontWeight: FontWeight.w400,
          color: onSurfaceVariantDark,
        ),
      ),

      // Bottom Sheet Theme
      bottomSheetTheme: BottomSheetThemeData(
        backgroundColor: surfaceDark,
        surfaceTintColor: Colors.transparent,
        elevation: 8,
        shape: const RoundedRectangleBorder(
          borderRadius: BorderRadius.vertical(top: Radius.circular(20)),
        ),
        modalBackgroundColor: surfaceDark,
        dragHandleColor: onSurfaceDisabledDark,
        showDragHandle: true,
      ),

      // Snack Bar Theme
      snackBarTheme: SnackBarThemeData(
        backgroundColor: neutral50,
        contentTextStyle: _inter(
          fontSize: 14,
          fontWeight: FontWeight.w400,
          color: neutral900,
        ),
        actionTextColor: primaryGreenLight,
        behavior: SnackBarBehavior.floating,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(12),
        ),
        elevation: 4,
      ),

      // Tab Bar Theme
      tabBarTheme: TabBarThemeData(
        labelColor: primaryGreenLight,
        unselectedLabelColor: onSurfaceVariantDark,
        indicatorColor: primaryGreenLight,
        indicatorSize: TabBarIndicatorSize.label,
        dividerColor: Colors.transparent,
        labelStyle: _inter(
          fontSize: 14,
          fontWeight: FontWeight.w600,
        ),
        unselectedLabelStyle: _inter(
          fontSize: 14,
          fontWeight: FontWeight.w400,
        ),
        overlayColor: WidgetStateProperty.resolveWith<Color>((states) {
          if (states.contains(WidgetState.pressed)) {
            return primaryGreenLight.withValues(alpha: 0.12);
            }
            if (states.contains(WidgetState.hovered)) {
              return primaryGreenLight.withValues(alpha: 0.08);
            }
            if (states.contains(WidgetState.focused)) {
              return primaryGreenLight.withValues(alpha: 0.12);
            }
            return Colors.transparent;
        }),
      ),

      // List Tile Theme
      listTileTheme: ListTileThemeData(
        contentPadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
        titleTextStyle: _inter(
          fontSize: 16,
          fontWeight: FontWeight.w500,
          color: onSurfaceDark,
        ),
        subtitleTextStyle: _inter(
          fontSize: 14,
          fontWeight: FontWeight.w400,
          color: onSurfaceVariantDark,
        ),
        leadingAndTrailingTextStyle: _inter(
          fontSize: 14,
          fontWeight: FontWeight.w400,
          color: onSurfaceVariantDark,
        ),
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(12),
        ),
        tileColor: Colors.transparent,
        selectedTileColor: primaryGreenDark,
        iconColor: onSurfaceVariantDark,
        textColor: onSurfaceDark,
      ),

      // Divider Theme
      dividerTheme: DividerThemeData(
        color: outlineVariantDark,
        thickness: 1,
        space: 1,
        indent: 16,
        endIndent: 16,
      ),

      // Progress Indicator Theme
      progressIndicatorTheme: ProgressIndicatorThemeData(
        color: primaryGreenLight,
        linearTrackColor: primaryGreenDark,
        circularTrackColor: primaryGreenDark,
      ),

      // Slider Theme
      sliderTheme: SliderThemeData(
        activeTrackColor: primaryGreenLight,
        inactiveTrackColor: primaryGreenDark,
        thumbColor: primaryGreenLight,
        overlayColor: primaryGreenLight.withValues(alpha: 0.12),
        valueIndicatorColor: primaryGreenLight,
        valueIndicatorTextStyle: _inter(
          fontSize: 12,
          fontWeight: FontWeight.w500,
          color: neutral900,
        ),
        trackHeight: 4,
        thumbShape: const RoundSliderThumbShape(enabledThumbRadius: 10),
        overlayShape: const RoundSliderOverlayShape(overlayRadius: 20),
      ),

      // Switch Theme
      switchTheme: SwitchThemeData(
        thumbColor: WidgetStateProperty.resolveWith<Color>((states) {
          if (states.contains(WidgetState.selected)) return primaryGreenLight;
          return neutral600;
        }),
        trackColor: WidgetStateProperty.resolveWith<Color>((states) {
          if (states.contains(WidgetState.selected)) return primaryGreenDark;
          return neutral700;
        }),
        overlayColor: WidgetStateProperty.resolveWith<Color>((states) {
          if (states.contains(WidgetState.selected)) {
            return primaryGreenLight.withValues(alpha: 0.12);
          }
          return neutral600.withValues(alpha: 0.12);
        }),
        trackOutlineColor: WidgetStateProperty.resolveWith<Color?>((states) {
          return null;
        }),
      ),

      // Checkbox Theme
      checkboxTheme: CheckboxThemeData(
        fillColor: WidgetStateProperty.resolveWith<Color>((states) {
          if (states.contains(WidgetState.selected)) return primaryGreenLight;
          return Colors.transparent;
        }),
        checkColor: WidgetStateProperty.all(neutral900),
        side: const BorderSide(color: outlineDark, width: 2),
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(4),
        ),
        overlayColor: WidgetStateProperty.resolveWith<Color>((states) {
          if (states.contains(WidgetState.pressed)) {
            return primaryGreenLight.withValues(alpha: 0.12);
          }
          if (states.contains(WidgetState.hovered)) {
            return primaryGreenLight.withValues(alpha: 0.08);
          }
          if (states.contains(WidgetState.focused)) {
            return primaryGreenLight.withValues(alpha: 0.12);
          }
          return Colors.transparent;
        }),
        materialTapTargetSize: MaterialTapTargetSize.shrinkWrap,
        visualDensity: VisualDensity.compact,
      ),

      // Radio Theme
      radioTheme: RadioThemeData(
        fillColor: WidgetStateProperty.resolveWith<Color>((states) {
          if (states.contains(WidgetState.selected)) return primaryGreenLight;
          return outlineDark;
        }),
        overlayColor: WidgetStateProperty.resolveWith<Color>((states) {
          if (states.contains(WidgetState.pressed)) {
            return primaryGreenLight.withValues(alpha: 0.12);
          }
          if (states.contains(WidgetState.hovered)) {
            return primaryGreenLight.withValues(alpha: 0.08);
          }
          if (states.contains(WidgetState.focused)) {
            return primaryGreenLight.withValues(alpha: 0.12);
          }
          return Colors.transparent;
        }),
        materialTapTargetSize: MaterialTapTargetSize.shrinkWrap,
        visualDensity: VisualDensity.compact,
      ),

      // Tooltip Theme
      tooltipTheme: TooltipThemeData(
        decoration: BoxDecoration(
          color: neutral50,
          borderRadius: BorderRadius.circular(8),
        ),
        textStyle: _inter(
          fontSize: 12,
          fontWeight: FontWeight.w400,
          color: neutral900,
        ),
        padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
        verticalOffset: 8,
        preferBelow: true,
      ),

      // Time Picker Theme
      timePickerTheme: TimePickerThemeData(
        backgroundColor: surfaceDark,
        hourMinuteTextColor: onSurfaceDark,
        hourMinuteColor: primaryGreenDark,
        dayPeriodTextColor: onSurfaceVariantDark,
        dayPeriodColor: surfaceVariantDark,
        dialHandColor: primaryGreenLight,
        dialBackgroundColor: primaryGreenDark,
        entryModeIconColor: primaryGreenLight,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(20),
        ),
      ),

      // Date Picker Theme
      datePickerTheme: DatePickerThemeData(
        backgroundColor: surfaceDark,
        headerBackgroundColor: primaryGreenLight,
        headerForegroundColor: neutral900,
        headerHeadlineStyle: _inter(
          fontSize: 24,
          fontWeight: FontWeight.w600,
          color: neutral900,
        ),
        headerHelpStyle: _inter(
          fontSize: 14,
          fontWeight: FontWeight.w400,
          color: neutral900.withValues(alpha: 0.8),
        ),
        weekdayStyle: _inter(
          fontSize: 12,
          fontWeight: FontWeight.w500,
          color: onSurfaceVariantDark,
        ),
        dayStyle: _inter(
          fontSize: 16,
          fontWeight: FontWeight.w400,
          color: onSurfaceDark,
        ),
        dayForegroundColor: WidgetStateProperty.resolveWith<Color>((states) {
          if (states.contains(WidgetState.selected)) return neutral900;
          if (states.contains(WidgetState.disabled)) return onSurfaceDisabledDark;
          return onSurfaceDark;
        }),
        dayBackgroundColor: WidgetStateProperty.resolveWith<Color>((states) {
          if (states.contains(WidgetState.selected)) return primaryGreenLight;
          if (states.contains(WidgetState.pressed)) return primaryGreenDark;
          if (states.contains(WidgetState.hovered)) return primaryGreenDark;
          return Colors.transparent;
        }),
        dayOverlayColor: WidgetStateProperty.resolveWith<Color>((states) {
          if (states.contains(WidgetState.pressed)) {
            return primaryGreenLight.withValues(alpha: 0.12);
          }
          if (states.contains(WidgetState.hovered)) {
            return primaryGreenLight.withValues(alpha: 0.08);
          }
          return Colors.transparent;
        }),
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(20),
        ),
        rangePickerHeaderBackgroundColor: primaryGreenDark,
        rangePickerHeaderForegroundColor: primaryGreenLight,
      ),

      // Navigation Drawer Theme
      navigationDrawerTheme: NavigationDrawerThemeData(
        backgroundColor: surfaceDark,
        surfaceTintColor: Colors.transparent,
        elevation: 8,
        labelTextStyle: WidgetStateProperty.resolveWith<TextStyle>((states) {
          if (states.contains(WidgetState.selected)) {
            return _inter(
              fontSize: 14,
              fontWeight: FontWeight.w500,
              color: primaryGreenLight,
            );
          }
          return _inter(
            fontSize: 14,
            fontWeight: FontWeight.w400,
            color: onSurfaceVariantDark,
          );
        }),
        iconTheme: WidgetStateProperty.resolveWith<IconThemeData>((states) {
          if (states.contains(WidgetState.selected)) {
            return const IconThemeData(color: primaryGreenLight, size: 24);
          }
          return const IconThemeData(color: onSurfaceVariantDark, size: 24);
        }),
      ),

      // Search Bar Theme
      searchBarTheme: SearchBarThemeData(
        backgroundColor: WidgetStateProperty.all(surfaceVariantDark),
        elevation: WidgetStateProperty.all(0),
        shadowColor: WidgetStateProperty.all(Colors.transparent),
        surfaceTintColor: WidgetStateProperty.all(Colors.transparent),
        padding: WidgetStateProperty.all(
          const EdgeInsets.symmetric(horizontal: 16),
        ),
        shape: WidgetStateProperty.all(
          RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
        ),
        side: WidgetStateProperty.all(
          BorderSide(color: outlineVariantDark, width: 1),
        ),
        hintStyle: WidgetStateProperty.all(
          _inter(
            fontSize: 16,
            fontWeight: FontWeight.w400,
            color: onSurfaceDisabledDark,
          ),
        ),
        textStyle: WidgetStateProperty.all(
          _inter(
            fontSize: 16,
            fontWeight: FontWeight.w400,
            color: onSurfaceDark,
          ),
        ),
      ),

      // Search View Theme
      searchViewTheme: SearchViewThemeData(
        backgroundColor: surfaceDark,
        elevation: 8,
        headerHintStyle: _inter(
          fontSize: 16,
          fontWeight: FontWeight.w400,
          color: onSurfaceDisabledDark,
        ),
        dividerColor: outlineVariantDark,
      ),
    );
  }
}
