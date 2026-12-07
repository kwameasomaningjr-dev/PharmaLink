import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:geolocator/geolocator.dart';
import 'package:go_router/go_router.dart';
import 'package:pharmalink/core/api/api_client.dart';
import 'package:pharmalink/core/constants/app_constants.dart';
import 'package:pharmalink/features/cart/models/cart_model.dart';
import 'package:pharmalink/features/cart/providers/cart_providers.dart';
import 'package:pharmalink/features/pharmacies/models/pharmacy_availability_model.dart';
import 'package:pharmalink/features/pharmacies/providers/pharmacy_providers.dart';
import 'package:pharmalink/shared/widgets/skeleton_loader.dart';
import 'package:pharmalink/shared/widgets/pharma_button.dart';
import 'package:url_launcher/url_launcher.dart';

class PharmacyFinderScreen extends ConsumerStatefulWidget {
  const PharmacyFinderScreen({super.key, required this.medicineId});

  final String medicineId;

  @override
  ConsumerState<PharmacyFinderScreen> createState() => _PharmacyFinderScreenState();
}

class _PharmacyFinderScreenState extends ConsumerState<PharmacyFinderScreen> {
  double _searchRadius = AppConstants.defaultSearchRadiusKm;

  @override
  void initState() {
    super.initState();
    _initializeLocationAndSearch();
  }

  Future<void> _initializeLocationAndSearch() async {
    await _requestLocationPermission();
    _performSearch();
  }

  Future<void> _requestLocationPermission() async {
    try {
      final permission = await Geolocator.checkPermission();
      if (permission == LocationPermission.denied) {
        await Geolocator.requestPermission();
      }

      if (await Geolocator.isLocationServiceEnabled()) {
        final position = await Geolocator.getCurrentPosition(
          locationSettings: LocationSettings(
            accuracy: LocationAccuracy.high,
            timeLimit: Duration(seconds: AppConstants.locationTimeoutSeconds),
          ),
        );
        ref.read(userLocationProvider.notifier).updateLocation(
          position.latitude,
          position.longitude,
        );
      }
    } catch (e) {
      // Location permission denied or unavailable - use default Accra coordinates
      debugPrint('Location unavailable: $e');
    }
  }

  void _performSearch() {
    final location = ref.read(userLocationProvider);
    final radius = ref.read(searchRadiusProvider);

    ref.read(pharmacyAvailabilityProvider.notifier).load(
      widget.medicineId,
      latitude: location?.latitude,
      longitude: location?.longitude,
      radiusKm: radius,
    );
  }

  void _updateRadius(double value) {
    setState(() => _searchRadius = value);
    ref.read(searchRadiusProvider.notifier).updateRadius(value);
    _performSearch();
  }

  @override
  Widget build(BuildContext context) {
    final pharmacyState = ref.watch(pharmacyAvailabilityProvider);
    final location = ref.watch(userLocationProvider);
    final theme = Theme.of(context);

    return Scaffold(
      appBar: AppBar(
        title: const Text('Find Pharmacies'),
        centerTitle: true,
        actions: [
          IconButton(
            icon: const Icon(Icons.my_location),
            onPressed: () async {
              await _requestLocationPermission();
              _performSearch();
            },
            tooltip: 'Use my location',
          ),
        ],
      ),
      body: Column(
        children: [
          // Search Radius Control
          Container(
            padding: const EdgeInsets.all(16),
            decoration: BoxDecoration(
              color: theme.colorScheme.surfaceContainerHighest.withValues(alpha: 0.3),
              border: Border(
                bottom: BorderSide(
                  color: theme.dividerColor,
                  width: 1,
                ),
              ),
            ),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Text(
                      'Search Radius',
                      style: theme.textTheme.titleMedium?.copyWith(
                        fontWeight: FontWeight.w600,
                      ),
                    ),
                    Text(
                      '${_searchRadius.toInt()} km',
                      style: theme.textTheme.titleMedium?.copyWith(
                        fontWeight: FontWeight.w600,
                        color: theme.colorScheme.primary,
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 8),
                Slider(
                  value: _searchRadius,
                  min: 1,
                  max: 50,
                  divisions: 49,
                  label: '${_searchRadius.toInt()} km',
                  onChanged: _updateRadius,
                ),
                if (location == null)
                  Padding(
                    padding: const EdgeInsets.only(top: 8),
                    child: Row(
                      children: [
                        Icon(
                          Icons.info_outline,
                          size: 16,
                          color: theme.colorScheme.onSurfaceVariant,
                        ),
                        const SizedBox(width: 4),
                        Expanded(
                          child: Text(
                            'Location not available. Showing results for default area.',
                            style: theme.textTheme.bodySmall?.copyWith(
                              color: theme.colorScheme.onSurfaceVariant,
                            ),
                          ),
                        ),
                      ],
                    ),
                  ),
              ],
            ),
          ),

          // Results
          Expanded(
            child: _buildResultsList(pharmacyState),
          ),
        ],
      ),
    );
  }

  Widget _buildResultsList(AsyncValue<List<PharmacyAvailability>> pharmacyState) {
    return pharmacyState.when(
      data: (pharmacies) {
        if (pharmacies.isEmpty) {
          return _buildEmptyState();
        }

        return ListView.builder(
          padding: const EdgeInsets.all(16),
          itemCount: pharmacies.length,
          itemBuilder: (context, index) {
            return _buildPharmacyCard(pharmacies[index]);
          },
        );
      },
      loading: () => _buildSkeletonList(),
      error: (error, stack) => _buildErrorState(error.toString()),
    );
  }

  Widget _buildPharmacyCard(PharmacyAvailability pharmacy) {
    final theme = Theme.of(context);
    final colorScheme = theme.colorScheme;
    final availability = pharmacy.availabilityStatus;

    return Card(
      margin: const EdgeInsets.only(bottom: 12),
      elevation: 1,
      child: InkWell(
        onTap: () => _handlePharmacyTap(pharmacy),
        borderRadius: BorderRadius.circular(12),
        child: Padding(
          padding: const EdgeInsets.all(16),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              // Pharmacy Name and Distance
              Row(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          pharmacy.pharmacyName,
                          style: theme.textTheme.titleMedium?.copyWith(
                            fontWeight: FontWeight.w600,
                            color: colorScheme.onSurface,
                          ),
                        ),
                        const SizedBox(height: 4),
                        if (pharmacy.distanceKm != null)
                          Row(
                            children: [
                              Icon(
                                Icons.location_on,
                                size: 16,
                                color: colorScheme.onSurfaceVariant,
                              ),
                              const SizedBox(width: 4),
                              Text(
                                '${pharmacy.distanceKm!.toStringAsFixed(1)} km away',
                                style: theme.textTheme.bodySmall?.copyWith(
                                  color: colorScheme.onSurfaceVariant,
                                ),
                              ),
                            ],
                          ),
                      ],
                    ),
                  ),
                  _buildAvailabilityBadge(context, availability),
                ],
              ),

              const SizedBox(height: 12),

              // Address
              Row(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Icon(
                    Icons.place_outlined,
                    size: 18,
                    color: colorScheme.onSurfaceVariant,
                  ),
                  const SizedBox(width: 8),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          pharmacy.addressLine,
                          style: theme.textTheme.bodyMedium?.copyWith(
                            color: colorScheme.onSurface,
                          ),
                        ),
                        Text(
                          '${pharmacy.city}, ${pharmacy.region}',
                          style: theme.textTheme.bodySmall?.copyWith(
                            color: colorScheme.onSurfaceVariant,
                          ),
                        ),
                      ],
                    ),
                  ),
                ],
              ),

              const SizedBox(height: 8),

              // Phone
              Row(
                children: [
                  Icon(
                    Icons.phone_outlined,
                    size: 18,
                    color: colorScheme.onSurfaceVariant,
                  ),
                  const SizedBox(width: 8),
                  Text(
                    pharmacy.phone,
                    style: theme.textTheme.bodyMedium?.copyWith(
                      color: colorScheme.onSurface,
                    ),
                  ),
                ],
              ),

              // Price if available
              if (pharmacy.priceFormatted != null) ...[
                const SizedBox(height: 8),
                Row(
                  children: [
                    Icon(
                      Icons.sell_outlined,
                      size: 18,
                      color: colorScheme.onSurfaceVariant,
                    ),
                    const SizedBox(width: 8),
                    Text(
                      'Price: ${pharmacy.priceFormatted}',
                      style: theme.textTheme.bodyMedium?.copyWith(
                        color: colorScheme.onSurface,
                        fontWeight: FontWeight.w500,
                      ),
                    ),
                  ],
                ),
              ],

              const SizedBox(height: 12),

              // Action Buttons
              if (widget.medicineId.trim().isNotEmpty &&
                  pharmacy.availabilityStatus !=
                      const AvailabilityStatus.outOfStock()) ...[
                PharmaButton.icon(
                  label: 'Add to Cart',
                  icon: Icons.add_shopping_cart_outlined,
                  isFullWidth: true,
                  onPressed: () => _addMedicineFromPharmacy(pharmacy),
                  style: PharmaButtonStyle.primary,
                  size: PharmaButtonSize.medium,
                ),
                const SizedBox(height: 8),
              ],
              Row(
                children: [
                  Expanded(
                    child: PharmaButton.icon(
                      label: 'Call Pharmacy',
                      icon: Icons.phone,
                      onPressed: () => _callPharmacy(pharmacy.phone),
                      style: PharmaButtonStyle.outline,
                      size: PharmaButtonSize.medium,
                    ),
                  ),
                  const SizedBox(width: 12),
                  if (pharmacy.latitude != 0 && pharmacy.longitude != 0)
                    Expanded(
                      child: PharmaButton.icon(
                        label: 'Get Directions',
                        icon: Icons.directions,
                        onPressed: () => _openDirections(pharmacy),
                        style: PharmaButtonStyle.secondary,
                        size: PharmaButtonSize.medium,
                      ),
                    ),
                ],
              ),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildAvailabilityBadge(BuildContext context, AvailabilityStatus status) {
    final theme = Theme.of(context);
    final colorScheme = theme.colorScheme;

    final (color, label) = switch (status) {
      Available() => (
          colorScheme.tertiaryContainer,
          'In Stock',
        ),
      Limited() => (
          colorScheme.secondaryContainer,
          'Limited Stock',
        ),
      OutOfStock() => (
          colorScheme.errorContainer,
          'Out of Stock',
        ),
      Unknown() => (
          colorScheme.surfaceContainerHighest,
          'Unknown',
        ),
      _ => (colorScheme.surfaceContainerHighest, 'Unknown'),
    };

    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
      decoration: BoxDecoration(
        color: color,
        borderRadius: BorderRadius.circular(12),
      ),
      child: Text(
        label,
        style: theme.textTheme.labelMedium?.copyWith(
          color: status == AvailabilityStatus.outOfStock()
              ? colorScheme.onErrorContainer
              : status == AvailabilityStatus.available()
                  ? colorScheme.onTertiaryContainer
                  : colorScheme.onSecondaryContainer,
          fontWeight: FontWeight.w600,
        ),
      ),
    );
  }

  Future<void> _callPharmacy(String phone) async {
    final uri = Uri.parse('tel:$phone');
    if (await canLaunchUrl(uri)) {
      await launchUrl(uri);
    } else {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(
            content: Text('Could not launch phone dialer'),
          ),
        );
      }
    }
  }

  Future<void> _openDirections(PharmacyAvailability pharmacy) async {
    final uri = Uri.parse(
      'https://www.google.com/maps/dir/?api=1&destination=${pharmacy.latitude},${pharmacy.longitude}',
    );
    if (await canLaunchUrl(uri)) {
      await launchUrl(uri);
    } else {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(
            content: Text('Could not open maps'),
          ),
        );
      }
    }
  }

  Future<void> _addMedicineFromPharmacy(PharmacyAvailability pharmacy) async {
    final medId = widget.medicineId.trim();
    if (medId.isEmpty) return;

    await ref.read(cartNotifierProvider.notifier).addToCart(
      AddToCartRequest(
        medicineId: medId,
        pharmacyId: pharmacy.pharmacyId,
        quantity: 1,
      ),
    );
    if (!mounted) return;
    final cartState = ref.read(cartNotifierProvider);
    if (cartState.hasError) {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text('Could not add to cart: ${formatApiError(cartState.error!)}')),
      );
      return;
    }
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(
        content: Text('Added item from ${pharmacy.pharmacyName} to cart'),
        action: SnackBarAction(
          label: 'View Cart',
          onPressed: () => context.push(AppConstants.cartRoute),
        ),
      ),
    );
  }

  void _handlePharmacyTap(PharmacyAvailability pharmacy) {
    if (widget.medicineId.trim().isNotEmpty &&
        pharmacy.availabilityStatus != const AvailabilityStatus.outOfStock()) {
      _addMedicineFromPharmacy(pharmacy);
      return;
    }
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(
        content: Text('Selected ${pharmacy.pharmacyName}'),
        action: SnackBarAction(
          label: 'Call',
          onPressed: () => _callPharmacy(pharmacy.phone),
        ),
      ),
    );
  }

  Widget _buildSkeletonList() {
    return ListView.builder(
      padding: const EdgeInsets.all(16),
      itemCount: 4,
      itemBuilder: (context, index) => const _PharmacyCardSkeleton(),
    );
  }

  Widget _buildEmptyState() {
    final theme = Theme.of(context);
    return Center(
      child: Padding(
        padding: const EdgeInsets.all(32),
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Icon(
              Icons.store_outlined,
              size: 80,
              color: theme.colorScheme.onSurfaceVariant.withValues(alpha: 0.5),
            ),
            const SizedBox(height: 16),
            Text(
              'No Pharmacies Found',
              style: theme.textTheme.headlineSmall?.copyWith(
                color: theme.colorScheme.onSurfaceVariant,
              ),
            ),
            const SizedBox(height: 8),
            Text(
              'Try increasing your search radius or check back later',
              style: theme.textTheme.bodyMedium?.copyWith(
                color: theme.colorScheme.onSurfaceVariant,
              ),
              textAlign: TextAlign.center,
            ),
            const SizedBox(height: 24),
            PharmaButton(
              label: 'Increase Radius',
              onPressed: () {
                if (_searchRadius < 50) {
                  _updateRadius((_searchRadius + 10).clamp(1, 50));
                }
              },
              style: PharmaButtonStyle.primary,
              icon: Icons.zoom_out_map,
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildErrorState(String error) {
    final theme = Theme.of(context);
    final colorScheme = theme.colorScheme;

    return Center(
      child: Padding(
        padding: const EdgeInsets.all(32),
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Icon(
              Icons.error_outline,
              size: 80,
              color: colorScheme.error,
            ),
            const SizedBox(height: 16),
            Text(
              'Failed to Load Pharmacies',
              style: theme.textTheme.headlineSmall?.copyWith(
                color: colorScheme.error,
              ),
            ),
            const SizedBox(height: 8),
            Text(
              error,
              style: theme.textTheme.bodyMedium?.copyWith(
                color: colorScheme.onSurfaceVariant,
              ),
              textAlign: TextAlign.center,
            ),
            const SizedBox(height: 24),
            PharmaButton(
              label: 'Retry',
              onPressed: _performSearch,
              style: PharmaButtonStyle.primary,
            ),
          ],
        ),
      ),
    );
  }
}

class _PharmacyCardSkeleton extends StatelessWidget {
  const _PharmacyCardSkeleton();

  @override
  Widget build(BuildContext context) {
    return Card(
      margin: const EdgeInsets.only(bottom: 12),
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            // Title and badge
            Row(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      SkeletonLoader.text(lines: 1, width: 200, lineHeight: 20),
                      const SizedBox(height: 4),
                      SkeletonLoader.text(lines: 1, width: 100, lineHeight: 16),
                    ],
                  ),
                ),
                SkeletonLoader.rectangular(
                  width: 100,
                  height: 32,
                  borderRadius: BorderRadius.circular(12),
                ),
              ],
            ),
            const SizedBox(height: 12),

            // Address
            Row(
              children: [
                SkeletonLoader.circular(width: 18, height: 18),
                const SizedBox(width: 8),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      SkeletonLoader.text(lines: 1, width: double.infinity, lineHeight: 20),
                      const SizedBox(height: 4),
                      SkeletonLoader.text(lines: 1, width: 150, lineHeight: 16),
                    ],
                  ),
                ),
              ],
            ),
            const SizedBox(height: 8),

            // Phone
            Row(
              children: [
                SkeletonLoader.circular(width: 18, height: 18),
                const SizedBox(width: 8),
                SkeletonLoader.text(lines: 1, width: 120, lineHeight: 20),
              ],
            ),
            const SizedBox(height: 12),

            // Buttons
            Row(
              children: [
                Expanded(
                  child: SkeletonLoader.rectangular(
                    height: 48,
                    borderRadius: BorderRadius.circular(8),
                  ),
                ),
                const SizedBox(width: 12),
                Expanded(
                  child: SkeletonLoader.rectangular(
                    height: 48,
                    borderRadius: BorderRadius.circular(8),
                  ),
                ),
              ],
            ),
          ],
        ),
      ),
    );
  }
}
