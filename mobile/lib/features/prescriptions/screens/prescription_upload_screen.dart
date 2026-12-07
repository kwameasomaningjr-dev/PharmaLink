import 'dart:typed_data';

import 'package:dio/dio.dart';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:image_picker/image_picker.dart';
import 'package:pharmalink/core/api/api_client.dart';
import 'package:pharmalink/core/constants/app_constants.dart';
import 'package:pharmalink/shared/widgets/pharma_button.dart';

class PrescriptionUploadScreen extends ConsumerStatefulWidget {
  const PrescriptionUploadScreen({super.key});
  @override
  ConsumerState<PrescriptionUploadScreen> createState() =>
      _PrescriptionUploadScreenState();
}

class _PrescriptionUploadScreenState
    extends ConsumerState<PrescriptionUploadScreen> {
  final _order = TextEditingController();
  final _picker = ImagePicker();
  XFile? _image;
  Uint8List? _imageBytes;
  bool _busy = false;
  @override
  void dispose() {
    _order.dispose();
    super.dispose();
  }

  Future<void> _choose() async {
    final f = await _picker.pickImage(
      source: ImageSource.gallery,
      imageQuality: 90,
    );
    if (f == null) return;
    final bytes = await f.readAsBytes();
    if (bytes.length > AppConstants.maxImageSizeBytes) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(content: Text('Image must be smaller than 5 MB')),
        );
      }
      return;
    }
    setState(() {
      _image = f;
      _imageBytes = bytes;
    });
  }

  Future<void> _submit() async {
    if (_order.text.trim().isEmpty || _image == null || _imageBytes == null) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(
          content: Text('Enter an order ID and choose a prescription image.'),
        ),
      );
      return;
    }
    setState(() => _busy = true);
    try {
      final ext = _image!.name.split('.').last.toLowerCase();
      if (!['jpg', 'jpeg', 'png'].contains(ext)) {
        throw Exception('Choose a JPG or PNG image.');
      }
      final form = FormData.fromMap({
        'order_id': _order.text.trim(),
        'file': MultipartFile.fromBytes(
          _imageBytes!,
          filename: _image!.name,
        ),
      });
      await ref
          .read(dioProvider)
          .post(
            '/prescriptions',
            data: form,
            options: Options(contentType: 'multipart/form-data'),
          );
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(content: Text('Prescription uploaded for review.')),
        );
        setState(() {
          _image = null;
          _imageBytes = null;
        });
      }
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text('Prescription upload failed: $e')),
        );
      }
    } finally {
      if (mounted) setState(() => _busy = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final colorScheme = theme.colorScheme;

    return Scaffold(
      appBar: AppBar(title: const Text('Upload prescription')),
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          const Text(
            'Attach a clear photo of the prescription to an order for pharmacy review.',
          ),
          const SizedBox(height: 12),
          Container(
            padding: const EdgeInsets.all(14),
            decoration: BoxDecoration(
              color: colorScheme.primaryContainer.withValues(alpha: 0.45),
              borderRadius: BorderRadius.circular(12),
              border: Border.all(
                color: colorScheme.primary.withValues(alpha: 0.25),
              ),
            ),
            child: Row(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Icon(
                  Icons.verified_user_outlined,
                  size: 20,
                  color: colorScheme.primary,
                ),
                const SizedBox(width: 10),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        'Prescription Privacy (Ghana Act 843)',
                        style: theme.textTheme.labelLarge?.copyWith(
                          color: colorScheme.primary,
                          fontWeight: FontWeight.w600,
                        ),
                      ),
                      const SizedBox(height: 4),
                      Text(
                        'Your prescription image is encrypted in transit and shared strictly with licensed dispensing pharmacists for clinical review.',
                        style: theme.textTheme.bodySmall?.copyWith(
                          color: colorScheme.onSurface,
                          height: 1.4,
                        ),
                      ),
                      const SizedBox(height: 4),
                      GestureDetector(
                        onTap: () => context.push(AppConstants.privacyRoute),
                        child: Text(
                          'Read Privacy & Prescription Safety',
                          style: theme.textTheme.labelMedium?.copyWith(
                            color: colorScheme.primary,
                            fontWeight: FontWeight.w600,
                            decoration: TextDecoration.underline,
                            decorationColor: colorScheme.primary,
                          ),
                        ),
                      ),
                    ],
                  ),
                ),
              ],
            ),
          ),
          const SizedBox(height: 16),
          TextField(
            controller: _order,
            decoration: const InputDecoration(labelText: 'Order ID'),
          ),
          const SizedBox(height: 16),
          OutlinedButton.icon(
            onPressed: _busy ? null : _choose,
            icon: const Icon(Icons.upload_file),
            label: Text(_image?.name ?? 'Choose prescription image'),
          ),
          if (_imageBytes != null)
            Padding(
              padding: const EdgeInsets.only(top: 12),
              child: Image.memory(
                _imageBytes!,
                height: 180,
                fit: BoxFit.contain,
              ),
            ),
          const SizedBox(height: 24),
          PharmaButton(
            label: 'Submit prescription',
            onPressed: _busy ? null : _submit,
            isLoading: _busy,
            style: PharmaButtonStyle.primary,
            size: PharmaButtonSize.large,
          ),
        ],
      ),
    );
  }
}
