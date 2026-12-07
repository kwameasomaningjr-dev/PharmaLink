class Cart {
  const Cart({
    required this.items,
    required this.subtotal,
    required this.total,
  });
  final List<CartItem> items;
  final int subtotal, total;
  int get deliveryFee => 0;
}

class CartItem {
  const CartItem({
    required this.id,
    required this.medicineId,
    required this.pharmacyId,
    required this.medicineName,
    required this.unitPrice,
    required this.quantity,
    required this.lineTotal,
    this.medicineBrandName,
    this.strength = '',
    this.formulation = '',
    this.prescriptionRequired = false,
  });
  final String id, medicineId, pharmacyId, medicineName;
  final int unitPrice, quantity, lineTotal;
  final String? medicineBrandName;
  final String strength, formulation;
  final bool prescriptionRequired;
  factory CartItem.fromJson(Map<String, dynamic> j) => CartItem(
    id: '${j['id'] ?? ''}',
    medicineId: '${j['medicine_id'] ?? ''}',
    pharmacyId: '${j['pharmacy_id'] ?? ''}',
    medicineName: '${j['generic_name'] ?? j['medicine_name'] ?? 'Medicine'}',
    medicineBrandName: j['brand_name']?.toString(),
    strength: '${j['strength_value'] ?? ''}${j['strength_unit'] ?? ''}',
    formulation: '${j['formulation'] ?? ''}',
    unitPrice: _int(j['unit_price_minor']),
    quantity: _int(j['quantity']),
    lineTotal: _int(j['unit_price_minor']) * _int(j['quantity']),
    prescriptionRequired: j['prescription_required'] == true,
  );
}

class AddToCartRequest {
  const AddToCartRequest({
    required this.medicineId,
    required this.pharmacyId,
    required this.quantity,
  });
  final String medicineId, pharmacyId;
  final int quantity;
  Map<String, dynamic> toJson() => {
    'medicine_id': medicineId,
    'pharmacy_id': pharmacyId,
    'quantity': quantity,
  };
}

class UpdateCartItemRequest {
  const UpdateCartItemRequest({required this.quantity});
  final int quantity;
  Map<String, dynamic> toJson() => {'quantity': quantity};
}

int _int(dynamic v) => v is num ? v.toInt() : int.tryParse('$v') ?? 0;
