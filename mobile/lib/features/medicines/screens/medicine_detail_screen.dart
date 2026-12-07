import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:pharmalink/core/constants/app_constants.dart';
import 'package:pharmalink/features/medicines/models/medicine_model.dart';
import 'package:pharmalink/features/medicines/providers/medicine_providers.dart';
import 'package:pharmalink/shared/widgets/pharma_button.dart';
import 'package:pharmalink/shared/widgets/skeleton_loader.dart';

class MedicineDetailScreen extends ConsumerWidget {
  const MedicineDetailScreen({super.key, required this.medicineId});

  final String medicineId;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final medicineAsync = ref.watch(medicineDetailProvider(medicineId));

    return Scaffold(
      appBar: AppBar(
        title: const Text('Medicine Details'),
        centerTitle: true,
      ),
      body: medicineAsync.when(
        data: (medicine) => _buildMedicineDetail(context, medicine),
        loading: () => _buildSkeleton(context),
        error: (error, stack) => _buildErrorState(context, error.toString(), ref),
      ),
    );
  }

  Widget _buildMedicineDetail(BuildContext context, Medicine medicine) {
    final theme = Theme.of(context);
    final colorScheme = theme.colorScheme;

    return SingleChildScrollView(
      padding: const EdgeInsets.all(16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          // Header Card with Medicine Name and Image
          Card(
            elevation: 0,
            color: colorScheme.surfaceContainerHighest.withValues(alpha: 0.3),
            shape: RoundedRectangleBorder(
              borderRadius: BorderRadius.circular(16),
              side: BorderSide(color: colorScheme.outline.withValues(alpha: 0.2)),
            ),
            child: Padding(
              padding: const EdgeInsets.all(20),
              child: Column(
                children: [
                  // Medicine Image Placeholder
                  Container(
                    width: 120,
                    height: 120,
                    decoration: BoxDecoration(
                      color: colorScheme.surfaceContainerHighest,
                      borderRadius: BorderRadius.circular(12),
                    ),
                    child: Icon(
                      Icons.medication_outlined,
                      color: colorScheme.onSurfaceVariant,
                      size: 60,
                    ),
                  ),
                  const SizedBox(height: 16),

                  // Brand Name
                  if (medicine.brandName != null && medicine.brandName!.isNotEmpty)
                    Text(
                      medicine.brandName!,
                      style: theme.textTheme.headlineSmall?.copyWith(
                        fontWeight: FontWeight.w700,
                        color: colorScheme.onSurface,
                      ),
                      textAlign: TextAlign.center,
                    ),

                  // Generic Name
                  Text(
                    medicine.genericName,
                    style: theme.textTheme.titleLarge?.copyWith(
                      fontWeight: FontWeight.w500,
                      color: colorScheme.onSurfaceVariant,
                    ),
                    textAlign: TextAlign.center,
                  ),
                  const SizedBox(height: 8),

                  // Strength & Formulation
                  if (medicine.strengthValue != null && medicine.strengthUnit != null)
                    Container(
                      padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
                      decoration: BoxDecoration(
                        color: colorScheme.primaryContainer,
                        borderRadius: BorderRadius.circular(20),
                      ),
                      child: Text(
                        '${medicine.strengthValue}${medicine.strengthUnit} • ${medicine.formulation}',
                        style: theme.textTheme.bodyMedium?.copyWith(
                          fontWeight: FontWeight.w600,
                          color: colorScheme.onPrimaryContainer,
                        ),
                      ),
                    )
                  else
                    Container(
                      padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
                      decoration: BoxDecoration(
                        color: colorScheme.primaryContainer,
                        borderRadius: BorderRadius.circular(20),
                      ),
                      child: Text(
                        medicine.formulation,
                        style: theme.textTheme.bodyMedium?.copyWith(
                          fontWeight: FontWeight.w600,
                          color: colorScheme.onPrimaryContainer,
                        ),
                      ),
                    ),

                  // Prescription Required Badge
                  if (medicine.prescriptionRequired) ...[
                    const SizedBox(height: 12),
                    Container(
                      padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
                      decoration: BoxDecoration(
                        color: colorScheme.errorContainer,
                        borderRadius: BorderRadius.circular(20),
                      ),
                      child: Row(
                        mainAxisSize: MainAxisSize.min,
                        children: [
                          Icon(
                            Icons.medical_information_outlined,
                            size: 18,
                            color: colorScheme.onErrorContainer,
                          ),
                          const SizedBox(width: 8),
                          Text(
                            'Prescription Required',
                            style: theme.textTheme.bodyMedium?.copyWith(
                              fontWeight: FontWeight.w600,
                              color: colorScheme.onErrorContainer,
                            ),
                          ),
                        ],
                      ),
                    ),
                  ],
                ],
              ),
            ),
          ),

          const SizedBox(height: 24),

          // Details Section
          _buildSectionHeader(context, 'Details'),
          const SizedBox(height: 12),
          _buildDetailCard(context, [
            _DetailRow(
              label: 'Generic Name',
              value: medicine.genericName,
              icon: Icons.medical_services_outlined,
            ),
            if (medicine.brandName != null && medicine.brandName!.isNotEmpty)
              _DetailRow(
                label: 'Brand Name',
                value: medicine.brandName!,
                icon: Icons.branding_watermark_outlined,
              ),
            if (medicine.strengthValue != null && medicine.strengthUnit != null)
              _DetailRow(
                label: 'Strength',
                value: '${medicine.strengthValue} ${medicine.strengthUnit}',
                icon: Icons.straighten_outlined,
              ),
            _DetailRow(
              label: 'Formulation',
              value: medicine.formulation,
              icon: Icons.science_outlined,
            ),
            if (medicine.packSize != null && medicine.packUnit != null)
              _DetailRow(
                label: 'Pack Size',
                value: '${medicine.packSize} ${medicine.packUnit}',
                icon: Icons.inventory_2_outlined,
              ),
            _DetailRow(
              label: 'Prescription Required',
              value: medicine.prescriptionRequired ? 'Yes' : 'No',
              icon: Icons.assignment_outlined,
              valueColor: medicine.prescriptionRequired
                  ? colorScheme.error
                  : colorScheme.tertiary,
            ),
          ]),

          const SizedBox(height: 24),

          // Action Buttons
          _buildSectionHeader(context, 'Actions'),
          const SizedBox(height: 12),
          Row(
            children: [
              Expanded(
                child: PharmaButton.icon(
                  label: 'Find Pharmacies',
                  icon: Icons.store_outlined,
                  onPressed: () => context.push('/pharmacies/${medicine.id}'),
                  style: PharmaButtonStyle.primary,
                  size: PharmaButtonSize.large,
                ),
              ),
              const SizedBox(width: 12),
              Expanded(
                child: PharmaButton.icon(
                  label: medicine.prescriptionRequired
                      ? 'Upload Prescription'
                      : 'View Cart',
                  icon: medicine.prescriptionRequired
                      ? Icons.add_photo_alternate_outlined
                      : Icons.shopping_cart_outlined,
                  onPressed: () {
                    if (medicine.prescriptionRequired) {
                      context.push('/prescriptions');
                    } else {
                      context.push(AppConstants.cartRoute);
                    }
                  },
                  style: medicine.prescriptionRequired
                      ? PharmaButtonStyle.outline
                      : PharmaButtonStyle.secondary,
                  size: PharmaButtonSize.large,
                ),
              ),
            ],
          ),

          const SizedBox(height: 32),
        ],
      ),
    );
  }

  Widget _buildSectionHeader(BuildContext context, String title) {
    final theme = Theme.of(context);
    return Text(
      title,
      style: theme.textTheme.titleLarge?.copyWith(
        fontWeight: FontWeight.w700,
        color: theme.colorScheme.onSurface,
      ),
    );
  }

  Widget _buildDetailCard(BuildContext context, List<_DetailRow> rows) {
    final theme = Theme.of(context);
    final colorScheme = theme.colorScheme;

    return Card(
      elevation: 1,
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(12),
        side: BorderSide(color: colorScheme.outline.withValues(alpha: 0.2)),
      ),
      child: Column(
        children: [
          for (var index = 0; index < rows.length; index++)
            _buildDetailRow(context, rows[index], index == rows.length - 1),
        ],
      ),
    );
  }

  Widget _buildDetailRow(BuildContext context, _DetailRow row, bool isLast) {
    final theme = Theme.of(context);
    final colorScheme = theme.colorScheme;

    return Column(
      children: [
        ListTile(
          leading: Container(
            padding: const EdgeInsets.all(8),
            decoration: BoxDecoration(
              color: colorScheme.primaryContainer.withValues(alpha: 0.5),
              borderRadius: BorderRadius.circular(8),
            ),
            child: Icon(
              row.icon,
              size: 20,
              color: colorScheme.primary,
            ),
          ),
          title: Text(
            row.label,
            style: theme.textTheme.bodyMedium?.copyWith(
              fontWeight: FontWeight.w500,
              color: colorScheme.onSurfaceVariant,
            ),
          ),
          trailing: Text(
            row.value,
            style: theme.textTheme.bodyMedium?.copyWith(
              fontWeight: FontWeight.w600,
              color: row.valueColor ?? colorScheme.onSurface,
            ),
          ),
          contentPadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 4),
        ),
        if (!isLast)
          Divider(
            height: 1,
            thickness: 1,
            indent: 56,
            endIndent: 16,
            color: colorScheme.outline.withValues(alpha: 0.2),
          ),
      ],
    );
  }

  Widget _buildSkeleton(BuildContext context) {
    final theme = Theme.of(context);

    return SingleChildScrollView(
      padding: const EdgeInsets.all(16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          // Header Card Skeleton
          Card(
            elevation: 0,
            color: theme.colorScheme.surfaceContainerHighest.withValues(alpha: 0.3),
            shape: RoundedRectangleBorder(
              borderRadius: BorderRadius.circular(16),
              side: BorderSide(
                color: theme.colorScheme.outline.withValues(alpha: 0.2),
              ),
            ),
            child: Padding(
              padding: const EdgeInsets.all(20),
              child: Column(
                children: [
                  SkeletonLoader.circular(width: 120, height: 120, borderRadius: BorderRadius.circular(12)),
                  const SizedBox(height: 16),
                  SkeletonLoader.text(lines: 1, width: 200, lineHeight: 28),
                  const SizedBox(height: 8),
                  SkeletonLoader.text(lines: 1, width: 180, lineHeight: 24),
                  const SizedBox(height: 8),
                  SkeletonLoader.rectangular(width: 160, height: 36, borderRadius: BorderRadius.circular(20)),
                  const SizedBox(height: 12),
                  SkeletonLoader.rectangular(width: 180, height: 40, borderRadius: BorderRadius.circular(20)),
                ],
              ),
            ),
          ),

          const SizedBox(height: 24),

          // Details Section Skeleton
          SkeletonLoader.text(lines: 1, width: 100, lineHeight: 28),
          const SizedBox(height: 12),
          Card(
            elevation: 1,
            child: Column(
              children: List.generate(5, (index) => Column(
                children: [
                  ListTile(
                    leading: SkeletonLoader.circular(width: 36, height: 36),
                    title: SkeletonLoader.text(lines: 1, width: 120),
                    trailing: SkeletonLoader.text(lines: 1, width: 80),
                  ),
                  if (index < 4)
                    Divider(height: 1, thickness: 1, indent: 56, endIndent: 16),
                ],
              )),
            ),
          ),

          const SizedBox(height: 24),

          // Action Buttons Skeleton
          SkeletonLoader.text(lines: 1, width: 80, lineHeight: 28),
          const SizedBox(height: 12),
          Row(
            children: [
              Expanded(child: SkeletonLoader.rectangular(height: 52, borderRadius: BorderRadius.circular(12))),
              const SizedBox(width: 12),
              Expanded(child: SkeletonLoader.rectangular(height: 52, borderRadius: BorderRadius.circular(12))),
            ],
          ),
        ],
      ),
    );
  }

  Widget _buildErrorState(BuildContext context, String error, WidgetRef ref) {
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
              'Failed to load medicine',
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
              onPressed: () {
                ref.invalidate(medicineDetailProvider(medicineId));
              },
              style: PharmaButtonStyle.primary,
            ),
          ],
        ),
      ),
    );
  }
}

class _DetailRow {
  const _DetailRow({
    required this.label,
    required this.value,
    required this.icon,
    this.valueColor,
  });

  final String label;
  final String value;
  final IconData icon;
  final Color? valueColor;
}
