import 'dart:async';

import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:pharmalink/core/constants/app_constants.dart';
import 'package:pharmalink/features/orders/repositories/order_repository.dart';
import 'package:pharmalink/features/payments/repositories/payment_repository.dart';
import 'package:pharmalink/shared/widgets/pharma_button.dart';
import 'package:url_launcher/url_launcher.dart';

class MoMoPaymentScreen extends ConsumerStatefulWidget {
  const MoMoPaymentScreen({super.key, required this.orderId});
  final String orderId;
  @override
  ConsumerState<MoMoPaymentScreen> createState() => _MoMoPaymentScreenState();
}

class _MoMoPaymentScreenState extends ConsumerState<MoMoPaymentScreen> {
  final _form = GlobalKey<FormState>();
  final _phone = TextEditingController();
  String _paymentKey = '';
  String _network = 'MTN';
  bool _busy = false;
  String? _paymentId;
  String? _providerReference;
  String? _authorizationUrl;
  Timer? _timer;
  int _elapsed = 0;
  String _status = '';
  bool _polling = false;
  String _normalizedPhone() => _phone.text
      .trim()
      .replaceAll(RegExp(r'[\s-]'), '')
      .replaceFirst(RegExp(r'^\+233'), '0');
  @override
  void dispose() {
    _timer?.cancel();
    _phone.dispose();
    super.dispose();
  }

  Future<void> _start() async {
    if (!_form.currentState!.validate()) return;
    _paymentKey = 'mobile-payment-${DateTime.now().microsecondsSinceEpoch}';
    setState(() => _busy = true);
    try {
      final p = await ref
          .read(paymentRepositoryProvider)
          .initiate(
            orderId: widget.orderId,
            phone: _normalizedPhone(),
            provider: switch (_network) {
              'Telecel' => 'vod',
              'AT' => 'atl',
              _ => 'mtn',
            },
            idempotencyKey: _paymentKey,
          );
      _paymentId = '${p['id'] ?? ''}';
      _providerReference = p['provider_reference']?.toString();
      _authorizationUrl = p['authorization_url']?.toString();
      setState(() {
        _busy = false;
        _status =
            p['display_text']?.toString() ??
            'Payment initiated. Approve the request on your phone.';
      });
      _timer = Timer.periodic(const Duration(seconds: 10), (_) => _poll());
    } catch (e) {
      if (!mounted) return;
      setState(() => _busy = false);
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text('Payment could not be initiated: $e')),
      );
    }
  }

  Future<void> _verifyNow() async {
    final refCode = _providerReference;
    if (refCode == null || refCode.isEmpty) return;
    try {
      final verified = await ref
          .read(paymentRepositoryProvider)
          .verifyByReference(refCode);
      final st = '${verified['status'] ?? ''}'.toUpperCase();
      if (!mounted) return;
      if (st == 'SUCCESS') {
        _timer?.cancel();
        setState(() => _status = 'Payment successful');
        context.go('${AppConstants.orderDetailRoute}/${widget.orderId}');
      } else {
        setState(() => _status = 'Current payment status: $st');
      }
    } catch (e) {
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text('Verification failed: $e')),
      );
    }
  }

  Future<void> _poll() async {
    if (_paymentId == null || _polling) return;
    _polling = true;
    _elapsed += 10;
    if (!mounted) return;
    if (_elapsed >= AppConstants.momoTimeoutSeconds) {
      _timer?.cancel();
      setState(() {
        _status = 'Payment is still pending. Check order status later.';
        _paymentId = null;
      });
      _polling = false;
      return;
    }
    try {
      final p = await ref.read(paymentRepositoryProvider).status(_paymentId!);
      final s = '${p['status'] ?? 'PENDING'}'.toUpperCase();
      if (s == 'SUCCESS') {
        _timer?.cancel();
        if (mounted) {
          setState(() => _status = 'Payment successful');
          context.go('${AppConstants.orderDetailRoute}/${widget.orderId}');
        }
      } else if (s == 'FAILED') {
        _timer?.cancel();
        if (mounted) {
          setState(() {
            _status = 'Payment failed. Please retry.';
            _paymentId = null;
          });
        }
      }
    } catch (_) {
      /* A transient poll failure should not end the payment wait. */
    } finally {
      _polling = false;
    }
  }

  @override
  Widget build(BuildContext context) {
    final order = ref.watch(orderProvider(widget.orderId));
    return Scaffold(
      appBar: AppBar(title: const Text('Mobile Money')),
      body: Padding(
        padding: const EdgeInsets.all(20),
        child: Form(
          key: _form,
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              const Text('Pay securely with mobile money'),
              const SizedBox(height: 20),
              DropdownButtonFormField<String>(
                initialValue: _network,
                items: const [
                  DropdownMenuItem(value: 'MTN', child: Text('MTN MoMo')),
                  DropdownMenuItem(
                    value: 'Telecel',
                    child: Text('Telecel Cash'),
                  ),
                  DropdownMenuItem(value: 'AT', child: Text('AT Money')),
                ],
                onChanged: (v) {
                  setState(() => _network = v ?? 'MTN');
                },
                decoration: const InputDecoration(labelText: 'Network'),
              ),
              const SizedBox(height: 16),
              TextFormField(
                controller: _phone,
                keyboardType: TextInputType.phone,
                decoration: const InputDecoration(
                  labelText: 'Mobile money number',
                  hintText: '024 123 4567',
                ),
                validator: (v) =>
                    v == null ||
                        !RegExp(r'^(?:0|\+233)[235]\d{8}$')
                            .hasMatch(v.trim().replaceAll(RegExp(r'[\s-]'), ''))
                    ? 'Enter a valid Ghanaian phone number'
                    : null,
              ),
              const SizedBox(height: 8),
              const Text(
                'Your selected network will send a payment approval prompt to this number.',
              ),
              const SizedBox(height: 20),
              Text('Order: ${widget.orderId}'),
              order.when(
                data: (value) => Text(
                  'Amount due: GHS ${(value.totalMinor / 100).toStringAsFixed(2)}',
                ),
                loading: () => const LinearProgressIndicator(),
                error: (_, _) => const Text(
                  'Order amount unavailable; the server will confirm the final amount.',
                ),
              ),
              const SizedBox(height: 20),
              PharmaButton(
                label: _busy ? 'Starting…' : 'Request payment',
                onPressed: _busy || _paymentId != null ? null : _start,
                style: PharmaButtonStyle.primary,
                size: PharmaButtonSize.large,
              ),
              if (_status.isNotEmpty)
                Padding(
                  padding: const EdgeInsets.only(top: 16),
                  child: Text(_status),
                ),
              if (_authorizationUrl != null && _authorizationUrl!.isNotEmpty) ...[
                const SizedBox(height: 12),
                OutlinedButton.icon(
                  onPressed: () async {
                    final uri = Uri.tryParse(_authorizationUrl!);
                    if (uri != null && await canLaunchUrl(uri)) {
                      await launchUrl(uri, mode: LaunchMode.externalApplication);
                    }
                  },
                  icon: const Icon(Icons.open_in_new),
                  label: const Text('Open Payment Checkout'),
                ),
              ],
              if (_providerReference != null && _providerReference!.isNotEmpty) ...[
                const SizedBox(height: 10),
                OutlinedButton(
                  onPressed: _verifyNow,
                  child: const Text('Verify Payment Now'),
                ),
              ],
            ],
          ),
        ),
      ),
    );
  }
}
