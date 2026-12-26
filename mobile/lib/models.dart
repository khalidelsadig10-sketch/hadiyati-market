class CategoryItem {
  final int id;
  final String nameAr;
  final String icon;

  CategoryItem({required this.id, required this.nameAr, required this.icon});

  factory CategoryItem.fromJson(Map<String, dynamic> json) {
    return CategoryItem(
      id: json['id'] as int,
      nameAr: (json['name_ar'] ?? '') as String,
      icon: (json['icon'] ?? '🎁') as String,
    );
  }
}

class ProductItem {
  final int id;
  final int? categoryId;
  final String name;
  final String description;
  final double price;
  final double? oldPrice;
  final int stockQty;
  final String imageEmoji;
  final String? badge;

  ProductItem({
    required this.id,
    this.categoryId,
    required this.name,
    required this.description,
    required this.price,
    this.oldPrice,
    required this.stockQty,
    required this.imageEmoji,
    this.badge,
  });

  factory ProductItem.fromJson(Map<String, dynamic> json) {
    return ProductItem(
      id: json['id'] as int,
      categoryId: json['category_id'] as int?,
      name: (json['name'] ?? '') as String,
      description: (json['description'] ?? '') as String,
      price: (json['price'] as num).toDouble(),
      oldPrice: json['old_price'] != null ? (json['old_price'] as num).toDouble() : null,
      stockQty: (json['stock_qty'] ?? 0) as int,
      imageEmoji: (json['image_emoji'] ?? '🎁') as String,
      badge: json['badge'] as String?,
    );
  }
}

class OrderSummary {
  final String orderNumber;
  final String customerName;
  final String fulfillmentType;
  final String status;
  final double totalAmount;

  OrderSummary({
    required this.orderNumber,
    required this.customerName,
    required this.fulfillmentType,
    required this.status,
    required this.totalAmount,
  });

  factory OrderSummary.fromJson(Map<String, dynamic> json) {
    return OrderSummary(
      orderNumber: (json['order_number'] ?? '') as String,
      customerName: (json['customer_name'] ?? '') as String,
      fulfillmentType: (json['fulfillment_type'] ?? 'delivery') as String,
      status: (json['status'] ?? 'pending') as String,
      totalAmount: (json['total_amount'] as num).toDouble(),
    );
  }
}
