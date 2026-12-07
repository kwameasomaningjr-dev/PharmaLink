class OrderSummary {
  const OrderSummary({
    required this.id,
    required this.number,
    required this.status,
    required this.totalMinor,
    required this.createdAt,
    required this.items,
    this.pharmacyName = '',
    this.pharmacyId = '',
  });
  final String id, number, status, pharmacyName, pharmacyId;
  final int totalMinor;
  final DateTime createdAt;
  final List<OrderLine> items;
  factory OrderSummary.fromJson(Map<String, dynamic> j) => OrderSummary(
    id: '${j['id'] ?? ''}',
    number: '${j['order_number'] ?? j['id'] ?? ''}',
    status: '${j['status'] ?? 'PENDING'}',
    totalMinor: _int(j['total_minor']),
    createdAt: DateTime.tryParse('${j['created_at'] ?? ''}') ?? DateTime.now(),
    pharmacyName:
        '${j['pharmacy_name'] ?? j['pharmacy']?['display_name'] ?? ''}',
    pharmacyId: '${j['pharmacy_id'] ?? ''}',
    items: ((j['items'] as List?) ?? [])
        .whereType<Map>()
        .map((e) => OrderLine.fromJson(Map<String, dynamic>.from(e)))
        .toList(),
  );
}

class OrderLine {
  const OrderLine({
    required this.name,
    required this.quantity,
    required this.unitPrice,
    required this.total,
    this.medicineId = '',
  });
  final String name, medicineId;
  final int quantity, unitPrice, total;
  factory OrderLine.fromJson(Map<String, dynamic> j) => OrderLine(
    name: '${j['display_name'] ?? j['medicine_name'] ?? 'Medicine'}',
    quantity: _int(j['quantity']),
    unitPrice: _int(j['unit_price_minor'] ?? j['unit_price']),
    total: _int(j['line_total_minor'] ?? j['line_total']),
    medicineId: '${j['medicine_id'] ?? ''}',
  );
}

int _int(dynamic value) =>
    value is num ? value.toInt() : int.tryParse('$value') ?? 0;
