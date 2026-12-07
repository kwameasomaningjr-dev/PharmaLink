import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:geolocator/geolocator.dart';
import 'package:pharmalink/core/constants/app_constants.dart';
import 'package:pharmalink/features/medicines/models/medicine_model.dart';
import 'package:pharmalink/features/medicines/providers/medicine_providers.dart';
import 'package:pharmalink/shared/widgets/skeleton_loader.dart';
import 'package:pharmalink/shared/widgets/pharma_button.dart';
import 'package:pharmalink/shared/widgets/pharma_input.dart';

class MedicineSearchScreen extends ConsumerStatefulWidget {
  const MedicineSearchScreen({super.key});

  @override
  ConsumerState<MedicineSearchScreen> createState() => _MedicineSearchScreenState();
}

class _MedicineSearchScreenState extends ConsumerState<MedicineSearchScreen> {
  final TextEditingController _searchController = TextEditingController();
  final ScrollController _scrollController = ScrollController();

  bool _isSearching = false;
  bool _showFilters = false;
  String _selectedFulfillment = 'ALL';
  double _searchRadius = AppConstants.defaultSearchRadiusKm;

  @override
  void initState() {
    super.initState();
    _scrollController.addListener(_onScroll);
    _searchController.addListener(_onSearchChanged);
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (mounted) _performSearch();
    });
    _requestLocationPermission();
  }

  @override
  void dispose() {
    _searchController.removeListener(_onSearchChanged);
    _searchController.dispose();
    _scrollController.removeListener(_onScroll);
    _scrollController.dispose();
    super.dispose();
  }

  void _onSearchChanged() {
    if (!_isSearching) return;

    final query = _searchController.text.trim();
    ref.read(searchParamsProvider.notifier).updateQuery(query.isEmpty ? null : query);
  }

  void _onScroll() {
    if (_scrollController.position.pixels >=
        _scrollController.position.maxScrollExtent - 200) {
      ref.read(medicineSearchProvider.notifier).loadMore(
        ref.read(searchParamsProvider),
      );
    }
  }

  Future<void> _requestLocationPermission() async {
    try {
      final permission = await Geolocator.checkPermission();
      if (permission == LocationPermission.denied) {
        await Geolocator.requestPermission();
      }

      if (await Geolocator.isLocationServiceEnabled()) {
        final position = await Geolocator.getCurrentPosition(
          locationSettings: const LocationSettings(
            accuracy: LocationAccuracy.high,
            timeLimit: Duration(seconds: AppConstants.locationTimeoutSeconds),
          ),
        );
        ref.read(searchParamsProvider.notifier).updateLocation(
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
    setState(() => _isSearching = true);

    final query = _searchController.text.trim();
    ref.read(searchParamsProvider.notifier).updateQuery(
      query.isEmpty ? null : query,
    );

    ref.read(medicineSearchProvider.notifier).search(
      ref.read(searchParamsProvider),
    );
  }

  void _clearSearch() {
    _searchController.clear();
    ref.read(searchParamsProvider.notifier).reset();
    ref.read(medicineSearchProvider.notifier).clear();
    setState(() => _isSearching = false);
  }

  @override
  Widget build(BuildContext context) {
    final searchState = ref.watch(medicineSearchProvider);
    final searchParams = ref.watch(searchParamsProvider);

    return Scaffold(
      appBar: AppBar(
        title: const Text(AppConstants.appName),
        centerTitle: true,
        actions: [
          IconButton(
            icon: Icon(_showFilters ? Icons.filter_list_off : Icons.filter_list),
            onPressed: () => setState(() => _showFilters = !_showFilters),
            tooltip: _showFilters ? 'Hide filters' : 'Show filters',
          ),
          IconButton(
            icon: const Icon(Icons.location_on),
            onPressed: _requestLocationPermission,
            tooltip: 'Use my location',
          ),
        ],
        bottom: _showFilters ? _buildFilterBar(context) : null,
      ),
      body: Column(
        children: [
          // Search Bar
          _buildSearchBar(context),

          // Active Filters Chips
          if (_hasActiveFilters(searchParams)) _buildActiveFilters(context, searchParams),

          // Results
          Expanded(
            child: _buildResultsList(searchState),
          ),
        ],
      ),
      floatingActionButton: _buildFloatingActionButton(context),
    );
  }

  Widget _buildSearchBar(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.fromLTRB(16, 12, 16, 8),
      child: Row(
        children: [
          Expanded(
            child: PharmaSearchField(
              controller: _searchController,
              hint: 'Search medicines...',
              onSubmitted: (_) => _performSearch(),
              onChanged: (_) {}, // Handled by listener
              onClear: _clearSearch,
            ),
          ),
          const SizedBox(width: 12),
          PharmaButton.icon(
            icon: Icons.search,
            onPressed: _performSearch,
            style: PharmaButtonStyle.primary,
            size: PharmaButtonSize.large,
            tooltip: 'Search',
          ),
        ],
      ),
    );
  }

  PreferredSizeWidget _buildFilterBar(BuildContext context) {
    return PreferredSize(
      preferredSize: const Size.fromHeight(120),
      child: Container(
        padding: const EdgeInsets.all(16),
        decoration: BoxDecoration(
          color: Theme.of(context).colorScheme.surfaceContainerHighest,
          border: Border(
            bottom: BorderSide(
              color: Theme.of(context).dividerColor,
              width: 1,
            ),
          ),
        ),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(
              'Filters',
              style: Theme.of(context).textTheme.titleMedium?.copyWith(
                fontWeight: FontWeight.w600,
              ),
            ),
            const SizedBox(height: 12),
            Wrap(
              spacing: 8,
              runSpacing: 8,
              children: [
                _buildFulfillmentFilterChip('ALL', 'All'),
                _buildFulfillmentFilterChip('PICKUP', 'Pickup'),
                _buildFulfillmentFilterChip('DELIVERY', 'Delivery'),
              ],
            ),
            const SizedBox(height: 12),
            Row(
              children: [
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        'Search Radius: ${_searchRadius.toInt()} km',
                        style: Theme.of(context).textTheme.bodySmall,
                      ),
                      Slider(
                        value: _searchRadius,
                        min: 1,
                        max: 50,
                        divisions: 49,
                        label: '${_searchRadius.toInt()} km',
                        onChanged: (value) {
                          setState(() => _searchRadius = value);
                          ref.read(searchParamsProvider.notifier).updateRadius(value);
                        },
                      ),
                    ],
                  ),
                ),
              ],
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildFulfillmentFilterChip(String value, String label) {
    final isSelected = _selectedFulfillment == value;
    return FilterChip(
      label: Text(label),
      selected: isSelected,
      onSelected: (selected) {
        setState(() {
          _selectedFulfillment = value;
        });
        ref.read(searchParamsProvider.notifier).updateFulfillmentType(
          value == 'ALL' ? null : value,
        );
      },
      selectedColor: Theme.of(context).colorScheme.primaryContainer,
      checkmarkColor: Theme.of(context).colorScheme.onPrimaryContainer,
      labelStyle: TextStyle(
        color: isSelected
            ? Theme.of(context).colorScheme.onPrimaryContainer
            : Theme.of(context).colorScheme.onSurfaceVariant,
      ),
      side: BorderSide(
        color: isSelected
            ? Theme.of(context).colorScheme.primary
            : Theme.of(context).colorScheme.outline,
      ),
    );
  }

  bool _hasActiveFilters(SearchParams params) {
    return params.q != null ||
           params.fulfillmentType != null ||
           params.radiusKm != null &&
           params.radiusKm != AppConstants.defaultSearchRadiusKm;
  }

  Widget _buildActiveFilters(BuildContext context, SearchParams params) {
    final chips = <Widget>[];

    if (params.q != null && params.q!.isNotEmpty) {
      chips.add(_buildFilterChip(
        context,
        'Search: "${params.q}"',
        () => ref.read(searchParamsProvider.notifier).updateQuery(null),
      ));
    }

    if (params.fulfillmentType != null) {
      chips.add(_buildFilterChip(
        context,
        'Fulfillment: ${params.fulfillmentType}',
        () => ref.read(searchParamsProvider.notifier).updateFulfillmentType(null),
      ));
    }

    if (params.radiusKm != null && params.radiusKm != AppConstants.defaultSearchRadiusKm) {
      chips.add(_buildFilterChip(
        context,
        'Radius: ${params.radiusKm!.toInt()} km',
        () => ref.read(searchParamsProvider.notifier).updateRadius(AppConstants.defaultSearchRadiusKm),
      ));
    }

    if (chips.isEmpty) return const SizedBox.shrink();

    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
      child: Wrap(
        spacing: 8,
        runSpacing: 8,
        children: [
          ...chips,
          TextButton.icon(
            icon: const Icon(Icons.clear_all, size: 16),
            label: const Text('Clear all'),
            onPressed: () {
              ref.read(searchParamsProvider.notifier).reset();
              _searchController.clear();
              setState(() {
                _selectedFulfillment = 'ALL';
                _searchRadius = AppConstants.defaultSearchRadiusKm;
              });
            },
          ),
        ],
      ),
    );
  }

  Widget _buildFilterChip(BuildContext context, String label, VoidCallback onRemove) {
    return InputChip(
      label: Text(label, style: Theme.of(context).textTheme.bodySmall),
      deleteIcon: const Icon(Icons.close, size: 16),
      onDeleted: onRemove,
      materialTapTargetSize: MaterialTapTargetSize.shrinkWrap,
      visualDensity: VisualDensity.compact,
    );
  }

  Widget _buildResultsList(AsyncValue<SearchResponse> searchState) {
    return searchState.when(
      data: (response) {
        if (response.results.isEmpty) {
          return _buildEmptyState();
        }

        return ListView.builder(
          controller: _scrollController,
          padding: const EdgeInsets.all(16),
          itemCount: response.results.length + (response.results.length < response.total ? 1 : 0),
          itemBuilder: (context, index) {
            if (index == response.results.length) {
              return _buildLoadMoreIndicator();
            }
            return _buildMedicineCard(response.results[index]);
          },
        );
      },
      loading: () => _buildSkeletonList(),
      error: (error, stack) => _buildErrorState(error.toString()),
    );
  }

  Widget _buildMedicineCard(SearchResultItem item) {
    final medicine = item.medicine;
    final pharmacy = item.pharmacy;
    final availability = item.availabilityState;
    final price = item.price;
    final distance = item.distanceKm;
    final fulfillment = item.fulfillment;

    return Card(
      margin: const EdgeInsets.only(bottom: 12),
      elevation: 1,
      child: InkWell(
        onTap: () => context.push('${AppConstants.medicineDetailRoute}/${medicine.id}'),
        borderRadius: BorderRadius.circular(12),
        child: Padding(
          padding: const EdgeInsets.all(12),
          child: Row(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              // Medicine Image Placeholder
              Container(
                width: 64,
                height: 64,
                decoration: BoxDecoration(
                  color: Theme.of(context).colorScheme.surfaceContainerHighest,
                  borderRadius: BorderRadius.circular(8),
                ),
                child: Icon(
                  Icons.medication_outlined,
                  color: Theme.of(context).colorScheme.onSurfaceVariant,
                  size: 32,
                ),
              ),
              const SizedBox(width: 12),

              // Medicine Info
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    // Medicine Name
                    Text(
                      _getDisplayName(medicine),
                      style: Theme.of(context).textTheme.titleMedium?.copyWith(
                        fontWeight: FontWeight.w600,
                      ),
                      maxLines: 2,
                      overflow: TextOverflow.ellipsis,
                    ),
                    const SizedBox(height: 4),

                    // Strength & Formulation
                    if (medicine.strengthValue != null && medicine.strengthUnit != null)
                      Text(
                        '${medicine.strengthValue}${medicine.strengthUnit} • ${medicine.formulation}',
                        style: Theme.of(context).textTheme.bodySmall?.copyWith(
                          color: Theme.of(context).colorScheme.onSurfaceVariant,
                        ),
                      )
                    else
                      Text(
                        medicine.formulation,
                        style: Theme.of(context).textTheme.bodySmall?.copyWith(
                          color: Theme.of(context).colorScheme.onSurfaceVariant,
                        ),
                      ),
                    const SizedBox(height: 4),

                    // Pack Size
                    if (medicine.packSize != null && medicine.packUnit != null)
                      Text(
                        'Pack: ${medicine.packSize} ${medicine.packUnit}',
                        style: Theme.of(context).textTheme.bodySmall?.copyWith(
                          color: Theme.of(context).colorScheme.onSurfaceVariant,
                        ),
                      ),
                    const SizedBox(height: 8),

                    // Pharmacy & Availability Row
                    Row(
                      children: [
                        // Availability Badge
                        _buildAvailabilityBadge(context, availability),
                        const SizedBox(width: 8),

                        // Pharmacy Name
                        Expanded(
                          child: Text(
                            pharmacy.displayName,
                            style: Theme.of(context).textTheme.bodySmall?.copyWith(
                              fontWeight: FontWeight.w500,
                            ),
                            maxLines: 1,
                            overflow: TextOverflow.ellipsis,
                          ),
                        ),

                        // Distance
                        if (distance != null)
                          Text(
                            '${distance.toStringAsFixed(1)} km',
                            style: Theme.of(context).textTheme.bodySmall?.copyWith(
                              color: Theme.of(context).colorScheme.onSurfaceVariant,
                            ),
                          ),
                      ],
                    ),
                  ],
                ),
              ),

              // Price & Actions
              Column(
                crossAxisAlignment: CrossAxisAlignment.end,
                children: [
                  Text(
                    price.formatted,
                    style: Theme.of(context).textTheme.titleMedium?.copyWith(
                      fontWeight: FontWeight.w700,
                      color: Theme.of(context).colorScheme.primary,
                    ),
                  ),
                  const SizedBox(height: 4),

                  // Fulfillment Icons
                  Row(
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      if (fulfillment.pickup)
                        _buildFulfillmentIcon(
                          context,
                          Icons.store_outlined,
                          'Pickup',
                        ),
                      if (fulfillment.delivery)
                        _buildFulfillmentIcon(
                          context,
                          Icons.local_shipping_outlined,
                          'Delivery',
                        ),
                    ],
                  ),

                  // Prescription Required Badge
                  if (medicine.prescriptionRequired)
                    Padding(
                      padding: const EdgeInsets.only(top: 4),
                      child: Container(
                        padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 2),
                        decoration: BoxDecoration(
                          color: Theme.of(context).colorScheme.errorContainer,
                          borderRadius: BorderRadius.circular(4),
                        ),
                        child: Text(
                          'Rx Required',
                          style: Theme.of(context).textTheme.labelSmall?.copyWith(
                            color: Theme.of(context).colorScheme.onErrorContainer,
                            fontWeight: FontWeight.w500,
                          ),
                        ),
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

  Widget _buildAvailabilityBadge(BuildContext context, AvailabilityState state) {
    final (color, label) = switch (state) {
      Verified() => (
          Theme.of(context).colorScheme.tertiaryContainer,
          'In Stock',
        ),
      Likely() => (
          Theme.of(context).colorScheme.secondaryContainer,
          'Likely Available',
        ),
      Uncertain() => (
          Theme.of(context).colorScheme.surfaceContainerHighest,
          'Check Availability',
        ),
      Unavailable() => (
          Theme.of(context).colorScheme.errorContainer,
          'Unavailable',
        ),
      _ => (
          Theme.of(context).colorScheme.surfaceContainerHighest,
          'Check Availability',
        ),
    };

    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 2),
      decoration: BoxDecoration(
        color: color,
        borderRadius: BorderRadius.circular(12),
      ),
      child: Text(
        label,
        style: Theme.of(context).textTheme.labelSmall?.copyWith(
          color: state == AvailabilityState.unavailable()
              ? Theme.of(context).colorScheme.onErrorContainer
              : Theme.of(context).colorScheme.onTertiaryContainer,
          fontWeight: FontWeight.w500,
        ),
      ),
    );
  }

  Widget _buildFulfillmentIcon(BuildContext context, IconData icon, String tooltip) {
    return Tooltip(
      message: tooltip,
      child: Container(
        padding: const EdgeInsets.all(4),
        decoration: BoxDecoration(
          color: Theme.of(context).colorScheme.primaryContainer,
          borderRadius: BorderRadius.circular(6),
        ),
        child: Icon(
          icon,
          size: 14,
          color: Theme.of(context).colorScheme.onPrimaryContainer,
        ),
      ),
    );
  }

  String _getDisplayName(Medicine medicine) {
    if (medicine.brandName != null && medicine.brandName!.isNotEmpty) {
      return '${medicine.brandName} (${medicine.genericName})';
    }
    return medicine.genericName;
  }

  Widget _buildSkeletonList() {
    return ListView.builder(
      padding: const EdgeInsets.all(16),
      itemCount: 6,
      itemBuilder: (context, index) => const _MedicineCardSkeleton(),
    );
  }

  Widget _buildLoadMoreIndicator() {
    return const Padding(
      padding: EdgeInsets.all(16),
      child: Center(
        child: CircularProgressIndicator(),
      ),
    );
  }

  Widget _buildEmptyState() {
    return Center(
      child: Padding(
        padding: const EdgeInsets.all(32),
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Icon(
              Icons.search_off,
              size: 80,
              color: Theme.of(context).colorScheme.onSurfaceVariant.withValues(alpha: 0.5),
            ),
            const SizedBox(height: 16),
            Text(
              'No medicines found',
              style: Theme.of(context).textTheme.headlineSmall?.copyWith(
                color: Theme.of(context).colorScheme.onSurfaceVariant,
              ),
            ),
            const SizedBox(height: 8),
            Text(
              'Try adjusting your search or filters',
              style: Theme.of(context).textTheme.bodyMedium?.copyWith(
                color: Theme.of(context).colorScheme.onSurfaceVariant,
              ),
              textAlign: TextAlign.center,
            ),
            const SizedBox(height: 24),
            PharmaButton(
              label: 'Clear Filters',
              onPressed: () {
                ref.read(searchParamsProvider.notifier).reset();
                _searchController.clear();
                setState(() {
                  _selectedFulfillment = 'ALL';
                  _searchRadius = AppConstants.defaultSearchRadiusKm;
                });
              },
              style: PharmaButtonStyle.outline,
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildErrorState(String error) {
    return Center(
      child: Padding(
        padding: const EdgeInsets.all(32),
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Icon(
              Icons.error_outline,
              size: 80,
              color: Theme.of(context).colorScheme.error,
            ),
            const SizedBox(height: 16),
            Text(
              'Something went wrong',
              style: Theme.of(context).textTheme.headlineSmall?.copyWith(
                color: Theme.of(context).colorScheme.error,
              ),
            ),
            const SizedBox(height: 8),
            Text(
              error,
              style: Theme.of(context).textTheme.bodyMedium?.copyWith(
                color: Theme.of(context).colorScheme.onSurfaceVariant,
              ),
              textAlign: TextAlign.center,
            ),
            const SizedBox(height: 24),
            PharmaButton(
              label: 'Retry',
              onPressed: () => ref.read(medicineSearchProvider.notifier).search(
                ref.read(searchParamsProvider),
              ),
              style: PharmaButtonStyle.primary,
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildFloatingActionButton(BuildContext context) {
    return FloatingActionButton.extended(
      onPressed: () => context.push(AppConstants.prescriptionsRoute),
      icon: const Icon(Icons.add_photo_alternate_outlined),
      label: const Text('Upload Prescription'),
      tooltip: 'Upload a prescription',
    );
  }
}

class _MedicineCardSkeleton extends StatelessWidget {
  const _MedicineCardSkeleton();

  @override
  Widget build(BuildContext context) {
    return Card(
      margin: const EdgeInsets.only(bottom: 12),
      child: Padding(
        padding: const EdgeInsets.all(12),
        child: Row(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            // Image placeholder
            SkeletonLoader.rectangular(
              width: 64,
              height: 64,
              borderRadius: BorderRadius.circular(8),
            ),
            const SizedBox(width: 12),

            // Content
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  // Title
                  SkeletonLoader.text(
                    lines: 2,
                    width: double.infinity,
                    lineHeight: 20,
                  ),
                  const SizedBox(height: 8),
                  // Subtitle
                  SkeletonLoader.text(
                    lines: 1,
                    width: 150,
                  ),
                  const SizedBox(height: 4),
                  // Pharmacy
                  SkeletonLoader.text(
                    lines: 1,
                    width: 120,
                  ),
                ],
              ),
            ),

            // Price
            Column(
              crossAxisAlignment: CrossAxisAlignment.end,
              children: [
                SkeletonLoader.text(
                  lines: 1,
                  width: 80,
                  lineHeight: 24,
                ),
                const SizedBox(height: 8),
                SkeletonLoader.circular(width: 32, height: 32),
              ],
            ),
          ],
        ),
      ),
    );
  }
}
