import 'package:flutter/material.dart';

enum PharmaButtonStyle {
  primary,
  secondary,
  outline,
  text,
  destructive,
}

enum PharmaButtonSize {
  small,
  medium,
  large,
}

class PharmaButton extends StatelessWidget {
  const PharmaButton({
    super.key,
    required this.onPressed,
    required this.label,
    this.style = PharmaButtonStyle.primary,
    this.size = PharmaButtonSize.medium,
    this.icon,
    this.leadingIcon,
    this.trailingIcon,
    this.isLoading = false,
    this.isFullWidth = false,
    this.enabled = true,
    this.tooltip,
  });

  const PharmaButton.icon({
    super.key,
    required this.onPressed,
    this.label = '',
    required this.icon,
    this.style = PharmaButtonStyle.primary,
    this.size = PharmaButtonSize.medium,
    this.leadingIcon,
    this.trailingIcon,
    this.isLoading = false,
    this.isFullWidth = false,
    this.enabled = true,
    this.tooltip,
  });

  final VoidCallback? onPressed;
  final String label;
  final PharmaButtonStyle style;
  final PharmaButtonSize size;
  final IconData? icon;
  final IconData? leadingIcon;
  final IconData? trailingIcon;
  final bool isLoading;
  final bool isFullWidth;
  final bool enabled;
  final String? tooltip;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final colorScheme = theme.colorScheme;
    final isDisabled = !enabled || isLoading || onPressed == null;

    final buttonStyle = _getButtonStyle(context, isDisabled);
    final textStyle = _getTextStyle(context);
    final iconSize = _getIconSize();

    Widget child = Row(
      mainAxisSize: isFullWidth ? MainAxisSize.max : MainAxisSize.min,
      mainAxisAlignment: MainAxisAlignment.center,
      children: [
        if (isLoading)
          SizedBox(
            width: iconSize,
            height: iconSize,
            child: CircularProgressIndicator(
              strokeWidth: 2,
              valueColor: AlwaysStoppedAnimation<Color>(
                _getLoadingColor(context),
              ),
            ),
          )
        else if (leadingIcon != null)
          Icon(leadingIcon, size: iconSize)
        else if (icon != null)
          Icon(icon, size: iconSize),
        if ((leadingIcon != null || icon != null) && label.isNotEmpty)
          const SizedBox(width: 8),
        if (label.isNotEmpty)
          Flexible(
            child: Text(
              label,
              style: textStyle,
              overflow: TextOverflow.ellipsis,
            ),
          ),
        if (trailingIcon != null && label.isNotEmpty)
          const SizedBox(width: 8),
        if (trailingIcon != null)
          Icon(trailingIcon, size: iconSize),
      ],
    );

    final button = switch (style) {
      PharmaButtonStyle.primary => FilledButton(
          style: buttonStyle,
          onPressed: isDisabled ? null : onPressed,
          child: child,
        ),
      PharmaButtonStyle.secondary => FilledButton.tonal(
          style: buttonStyle,
          onPressed: isDisabled ? null : onPressed,
          child: child,
        ),
      PharmaButtonStyle.outline => OutlinedButton(
          style: buttonStyle,
          onPressed: isDisabled ? null : onPressed,
          child: child,
        ),
      PharmaButtonStyle.text => TextButton(
          style: buttonStyle,
          onPressed: isDisabled ? null : onPressed,
          child: child,
        ),
      PharmaButtonStyle.destructive => FilledButton(
          style: buttonStyle.copyWith(
            backgroundColor: WidgetStatePropertyAll(colorScheme.errorContainer),
            foregroundColor: WidgetStatePropertyAll(colorScheme.onErrorContainer),
            overlayColor: WidgetStatePropertyAll(
              colorScheme.onErrorContainer.withValues(alpha: 0.1),
            ),
          ),
          onPressed: isDisabled ? null : onPressed,
          child: child,
        ),
    };

    if (tooltip != null) {
      return Tooltip(
        message: tooltip!,
        child: isFullWidth ? SizedBox(width: double.infinity, child: button) : button,
      );
    }

    return isFullWidth ? SizedBox(width: double.infinity, child: button) : button;
  }

  ButtonStyle _getButtonStyle(BuildContext context, bool isDisabled) {
    final size = _getSizeConfig();

    return ButtonStyle(
      minimumSize: WidgetStatePropertyAll(Size(size.minWidth, size.height)),
      padding: WidgetStatePropertyAll(_getPadding()),
      shape: WidgetStatePropertyAll(
        RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
      ),
      elevation: WidgetStatePropertyAll(0.0),
      shadowColor: WidgetStatePropertyAll(Colors.transparent),
      surfaceTintColor: WidgetStatePropertyAll(Colors.transparent),
    );
  }

  EdgeInsetsGeometry _getPadding() {
    switch (size) {
      case PharmaButtonSize.small:
        return const EdgeInsets.symmetric(horizontal: 16, vertical: 8);
      case PharmaButtonSize.medium:
        return const EdgeInsets.symmetric(horizontal: 24, vertical: 12);
      case PharmaButtonSize.large:
        return const EdgeInsets.symmetric(horizontal: 32, vertical: 16);
    }
  }

  TextStyle _getTextStyle(BuildContext context) {
    final theme = Theme.of(context);
    switch (size) {
      case PharmaButtonSize.small:
        return theme.textTheme.labelLarge!.copyWith(
          fontWeight: FontWeight.w600,
          letterSpacing: 0.1,
        );
      case PharmaButtonSize.medium:
        return theme.textTheme.titleMedium!.copyWith(
          fontWeight: FontWeight.w600,
          letterSpacing: 0.1,
        );
      case PharmaButtonSize.large:
        return theme.textTheme.titleLarge!.copyWith(
          fontWeight: FontWeight.w600,
          letterSpacing: 0.1,
        );
    }
  }

  double _getIconSize() {
    switch (size) {
      case PharmaButtonSize.small:
        return 16;
      case PharmaButtonSize.medium:
        return 20;
      case PharmaButtonSize.large:
        return 24;
    }
  }

  Color _getLoadingColor(BuildContext context) {
    final theme = Theme.of(context);
    final colorScheme = theme.colorScheme;
    switch (style) {
      case PharmaButtonStyle.primary:
        return colorScheme.onPrimary;
      case PharmaButtonStyle.secondary:
        return colorScheme.onSecondaryContainer;
      case PharmaButtonStyle.outline:
        return colorScheme.primary;
      case PharmaButtonStyle.text:
        return colorScheme.primary;
      case PharmaButtonStyle.destructive:
        return colorScheme.onErrorContainer;
    }
  }

  _ButtonSizeConfig _getSizeConfig() {
    switch (size) {
      case PharmaButtonSize.small:
        return _ButtonSizeConfig(minWidth: 88, height: 36);
      case PharmaButtonSize.medium:
        return _ButtonSizeConfig(minWidth: 120, height: 48);
      case PharmaButtonSize.large:
        return _ButtonSizeConfig(minWidth: 160, height: 56);
    }
  }
}

class _ButtonSizeConfig {
  const _ButtonSizeConfig({required this.minWidth, required this.height});
  final double minWidth;
  final double height;
}

class PharmaIconButton extends StatelessWidget {
  const PharmaIconButton({
    super.key,
    required this.onPressed,
    required this.icon,
    this.style = PharmaButtonStyle.outline,
    this.size = PharmaButtonSize.medium,
    this.tooltip,
    this.enabled = true,
    this.isLoading = false,
    this.badgeCount,
  });

  final VoidCallback? onPressed;
  final IconData icon;
  final PharmaButtonStyle style;
  final PharmaButtonSize size;
  final String? tooltip;
  final bool enabled;
  final bool isLoading;
  final int? badgeCount;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final colorScheme = theme.colorScheme;
    final isDisabled = !enabled || isLoading || onPressed == null;

    final iconSize = _getIconSize();

    Widget button = switch (style) {
      PharmaButtonStyle.primary => IconButton.filled(
          style: _getIconButtonStyle(context, colorScheme.primaryContainer),
          onPressed: isDisabled ? null : onPressed,
          icon: isLoading
              ? SizedBox(
                  width: iconSize,
                  height: iconSize,
                  child: CircularProgressIndicator(
                    strokeWidth: 2,
                    valueColor: AlwaysStoppedAnimation(colorScheme.onPrimaryContainer),
                  ),
                )
              : Icon(icon, size: iconSize),
          tooltip: tooltip,
        ),
      PharmaButtonStyle.secondary => IconButton.filledTonal(
          style: _getIconButtonStyle(context, colorScheme.secondaryContainer),
          onPressed: isDisabled ? null : onPressed,
          icon: isLoading
              ? SizedBox(
                  width: iconSize,
                  height: iconSize,
                  child: CircularProgressIndicator(
                    strokeWidth: 2,
                    valueColor: AlwaysStoppedAnimation(colorScheme.onSecondaryContainer),
                  ),
                )
              : Icon(icon, size: iconSize),
          tooltip: tooltip,
        ),
      PharmaButtonStyle.outline => IconButton.outlined(
          style: _getIconButtonStyle(context, Colors.transparent),
          onPressed: isDisabled ? null : onPressed,
          icon: isLoading
              ? SizedBox(
                  width: iconSize,
                  height: iconSize,
                  child: CircularProgressIndicator(
                    strokeWidth: 2,
                    valueColor: AlwaysStoppedAnimation(colorScheme.primary),
                  ),
                )
              : Icon(icon, size: iconSize),
          tooltip: tooltip,
        ),
      PharmaButtonStyle.text => IconButton(
          style: _getIconButtonStyle(context, Colors.transparent),
          onPressed: isDisabled ? null : onPressed,
          icon: isLoading
              ? SizedBox(
                  width: iconSize,
                  height: iconSize,
                  child: CircularProgressIndicator(
                    strokeWidth: 2,
                    valueColor: AlwaysStoppedAnimation(colorScheme.primary),
                  ),
                )
              : Icon(icon, size: iconSize),
          tooltip: tooltip,
        ),
      PharmaButtonStyle.destructive => IconButton.filled(
          style: _getIconButtonStyle(context, colorScheme.errorContainer),
          onPressed: isDisabled ? null : onPressed,
          icon: isLoading
              ? SizedBox(
                  width: iconSize,
                  height: iconSize,
                  child: CircularProgressIndicator(
                    strokeWidth: 2,
                    valueColor: AlwaysStoppedAnimation(colorScheme.onErrorContainer),
                  ),
                )
              : Icon(icon, size: iconSize),
          tooltip: tooltip,
        ),
    };

    if (badgeCount != null && badgeCount! > 0) {
      return Stack(
        clipBehavior: Clip.none,
        children: [
          button,
          Positioned(
            right: -4,
            top: -4,
            child: Container(
              padding: const EdgeInsets.all(2),
              decoration: BoxDecoration(
                color: colorScheme.error,
                shape: BoxShape.circle,
              ),
              constraints: const BoxConstraints(minWidth: 16, minHeight: 16),
              child: Center(
                child: Text(
                  badgeCount! > 99 ? '99+' : badgeCount.toString(),
                  style: theme.textTheme.labelSmall?.copyWith(
                    color: colorScheme.onError,
                    fontWeight: FontWeight.bold,
                    fontSize: 10,
                  ),
                ),
              ),
            ),
          ),
        ],
      );
    }

    return button;
  }

  ButtonStyle _getIconButtonStyle(BuildContext context, Color backgroundColor) {
    final colorScheme = Theme.of(context).colorScheme;
    final buttonSize = _getButtonSize();

    return IconButton.styleFrom(
      minimumSize: Size(buttonSize, buttonSize),
      maximumSize: Size(buttonSize, buttonSize),
      padding: EdgeInsets.zero,
      backgroundColor: backgroundColor,
      foregroundColor: backgroundColor == Colors.transparent
          ? colorScheme.primary
          : colorScheme.onSurface,
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
      elevation: 0.0,
    );
  }

  double _getButtonSize() {
    switch (size) {
      case PharmaButtonSize.small:
        return 36;
      case PharmaButtonSize.medium:
        return 44;
      case PharmaButtonSize.large:
        return 52;
    }
  }

  double _getIconSize() {
    switch (size) {
      case PharmaButtonSize.small:
        return 18;
      case PharmaButtonSize.medium:
        return 22;
      case PharmaButtonSize.large:
        return 26;
    }
  }
}
