import 'dart:convert';
import 'package:http/http.dart' as http;
import 'models.dart';

class HolaApiService {
  // استخدم 10.0.2.2 لمحاكي Android أو رابط السيرفر الحقيقي بعد النشر
  final String baseUrl;

  HolaApiService({this.baseUrl = 'http://10.0.2.2:8000'});

  Future<List<CategoryItem>> fetchCategories() async {
    final res = await http.get(Uri.parse('$baseUrl/api/categories'));
    if (res.statusCode != 200) throw Exception('فشل تحميل الأقسام');
    final List data = jsonDecode(utf8.decode(res.bodyBytes));
    return data.map((e) => CategoryItem.fromJson(e)).toList();
  }

  Future<List<ProductItem>> fetchProducts({int? categoryId, String? search}) async {
    final params = <String, String>{};
    if (categoryId != null) params['category_id'] = categoryId.toString();
    if (search != null && search.trim().isNotEmpty) params['search'] = search.trim();
    final uri = Uri.parse('$baseUrl/api/products').replace(queryParameters: params.isEmpty ? null : params);
    final res = await http.get(uri);
    if (res.statusCode != 200) throw Exception('فشل تحميل المنتجات');
    final List data = jsonDecode(utf8.decode(res.bodyBytes));
    return data.map((e) => ProductItem.fromJson(e)).toList();
  }

  Future<OrderSummary> trackOrder(String orderNumber) async {
    final res = await http.get(Uri.parse('$baseUrl/api/orders/${orderNumber.trim().toUpperCase()}'));
    if (res.statusCode != 200) throw Exception('لم يتم العثور على الطلب');
    final Map<String, dynamic> data = jsonDecode(utf8.decode(res.bodyBytes));
    return OrderSummary.fromJson(data);
  }

  Future<OrderSummary> createOrder({
    required String customerName,
    required String customerPhone,
    required String fulfillmentType,
    String? deliveryAddress,
    required List<Map<String, dynamic>> items,
  }) async {
    final res = await http.post(
      Uri.parse('$baseUrl/api/orders'),
      headers: {'Content-Type': 'application/json'},
      body: jsonEncode({
        'customer_name': customerName,
        'customer_phone': customerPhone,
        'fulfillment_type': fulfillmentType,
        'delivery_address': fulfillmentType == 'delivery' ? deliveryAddress : null,
        'payment_method': 'cod',
        'items': items,
      }),
    );
    if (res.statusCode != 201 && res.statusCode != 200) {
      throw Exception('تعذر إتمام الطلب (${res.statusCode})');
    }
    final Map<String, dynamic> data = jsonDecode(utf8.decode(res.bodyBytes));
    return OrderSummary.fromJson(data);
  }
}
