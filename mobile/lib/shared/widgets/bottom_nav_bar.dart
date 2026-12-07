import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

class BottomNavBar extends ConsumerWidget {
  const BottomNavBar({
    super.key,
    required this.navigationShell,
  });

  final StatefulNavigationShell navigationShell;

  void _onItemTapped(int index) {
    navigationShell.goBranch(
      index,
      initialLocation: index == navigationShell.currentIndex,
    );
  }

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final theme = Theme.of(context);
    final colorScheme = theme.colorScheme;

    return Scaffold(
      body: navigationShell,
      bottomNavigationBar: NavigationBar(
        selectedIndex: navigationShell.currentIndex,
        onDestinationSelected: _onItemTapped,
        indicatorColor: colorScheme.primaryContainer,
        labelBehavior: NavigationDestinationLabelBehavior.alwaysShow,
        height: 72,
        destinations: const [
          NavigationDestination(
            icon: Icon(Icons.search, size: 24),
            selectedIcon: Icon(Icons.search, size: 24),
            label: 'Medicines',
            tooltip: 'Search Medicines',
          ),
          NavigationDestination(
            icon: Icon(Icons.location_on_outlined, size: 24),
            selectedIcon: Icon(Icons.location_on, size: 24),
            label: 'Pharmacies',
            tooltip: 'Find Pharmacies',
          ),
          NavigationDestination(
            icon: Icon(Icons.shopping_cart_outlined, size: 24),
            selectedIcon: Icon(Icons.shopping_cart, size: 24),
            label: 'Cart',
            tooltip: 'Shopping Cart',
          ),
          NavigationDestination(
            icon: Icon(Icons.person_outline, size: 24),
            selectedIcon: Icon(Icons.person, size: 24),
            label: 'Profile',
            tooltip: 'Profile & Orders',
          ),
        ],
      ),
    );
  }
}
