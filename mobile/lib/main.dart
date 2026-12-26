import 'package:flutter/material.dart';
import 'api_service.dart';
import 'models.dart';

void main() {
  runApp(const HolaGiftsApp());
}

class CartEntry {
  final ProductItem product;
  int quantity;
  String giftWrap;
  String greetingCard;

  CartEntry({
    required this.product,
    this.quantity = 1,
    this.giftWrap = 'بدون تغليف',
    this.greetingCard = '',
  });
}

class HolaGiftsApp extends StatelessWidget {
  const HolaGiftsApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'Hola Gifts – هولا للهدايا',
      debugShowCheckedModeBanner: false,
      theme: ThemeData(
        useMaterial3: true,
        colorScheme: ColorScheme.fromSeed(
          seedColor: const Color(0xFFE91E63),
          secondary: const Color(0xFF1E88E5),
        ),
        scaffoldBackgroundColor: const Color(0xFFFFF9FB),
      ),
      home: const Directionality(
        textDirection: TextDirection.rtl,
        child: HomeScreen(),
      ),
    );
  }
}

class HomeScreen extends StatefulWidget {
  const HomeScreen({super.key});

  @override
  State<HomeScreen> createState() => _HomeScreenState();
}

class _HomeScreenState extends State<HomeScreen> {
  final HolaApiService _api = HolaApiService();
  final List<CartEntry> _cart = [];
  List<CategoryItem> _categories = [];
  List<ProductItem> _products = [];
  int? _selectedCategoryId;
  int _tabIndex = 0;
  bool _loading = true;
  String? _error;

  @override
  void initState() {
    super.initState();
    _loadData();
  }

  Future<void> _loadData() async {
    setState(() {
      _loading = true;
      _error = null;
    });
    try {
      final cats = await _api.fetchCategories();
      final prods = await _api.fetchProducts(categoryId: _selectedCategoryId);
      setState(() {
        _categories = cats;
        _products = prods;
      });
    } catch (_) {
      setState(() => _error = 'تعذر الاتصال بالـ Backend. تأكد من تشغيل FastAPI على المنفذ 8000.');
    } finally {
      setState(() => _loading = false);
    }
  }

  void _addToCart(ProductItem product) {
    final idx = _cart.indexWhere((e) => e.product.id == product.id);
    setState(() {
      if (idx >= 0) {
        _cart[idx].quantity++;
      } else {
        _cart.add(CartEntry(product: product));
      }
    });
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(content: Text('تمت إضافة "${product.name}" إلى السلة')),
    );
  }

  int get _cartItemCount => _cart.fold(0, (s, e) => s + e.quantity);

  @override
  Widget build(BuildContext context) {
    final pages = [
      _buildStoreBody(),
      CartScreen(
        api: _api,
        cart: _cart,
        onCartChanged: () => setState(() {}),
        onOrderCreated: (order) {
          setState(() {
            _cart.clear();
            _tabIndex = 2;
          });
          ScaffoldMessenger.of(context).showSnackBar(
            SnackBar(content: Text('تم تأكيد طلبك رقم: ${order.orderNumber}')),
          );
        },
      ),
      TrackOrderScreen(api: _api),
    ];

    return Scaffold(
      appBar: AppBar(
        title: const Text('Hola Gifts · هولا للهدايا'),
      ),
      body: pages[_tabIndex],
      bottomNavigationBar: NavigationBar(
        selectedIndex: _tabIndex,
        onDestinationSelected: (i) => setState(() => _tabIndex = i),
        destinations: [
          const NavigationDestination(icon: Icon(Icons.storefront), label: 'المتجر'),
          NavigationDestination(
            icon: Badge(
              isLabelVisible: _cartItemCount > 0,
              label: Text('$_cartItemCount'),
              child: const Icon(Icons.shopping_cart_outlined),
            ),
            label: 'السلة',
          ),
          const NavigationDestination(icon: Icon(Icons.local_shipping_outlined), label: 'تتبع'),
        ],
      ),
    );
  }

  Widget _buildStoreBody() {
    return RefreshIndicator(
      onRefresh: _loadData,
      child: _loading
          ? const Center(child: CircularProgressIndicator())
          : _error != null
              ? Center(
                  child: Padding(
                    padding: const EdgeInsets.all(24),
                    child: Column(
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        Text(_error!, textAlign: TextAlign.center),
                        const SizedBox(height: 12),
                        FilledButton(onPressed: _loadData, child: const Text('إعادة المحاولة')),
                      ],
                    ),
                  ),
                )
              : ListView(
                  padding: const EdgeInsets.all(16),
                  children: [
                    SizedBox(
                      height: 44,
                      child: ListView(
                        scrollDirection: Axis.horizontal,
                        children: [
                          ChoiceChip(
                            label: const Text('الكل'),
                            selected: _selectedCategoryId == null,
                            onSelected: (_) {
                              _selectedCategoryId = null;
                              _loadData();
                            },
                          ),
                          const SizedBox(width: 8),
                          ..._categories.map(
                            (c) => Padding(
                              padding: const EdgeInsets.only(left: 8),
                              child: ChoiceChip(
                                label: Text('${c.icon} ${c.nameAr}'),
                                selected: _selectedCategoryId == c.id,
                                onSelected: (_) {
                                  _selectedCategoryId = c.id;
                                  _loadData();
                                },
                              ),
                            ),
                          ),
                        ],
                      ),
                    ),
                    const SizedBox(height: 16),
                    ..._products.map(
                      (p) => Card(
                        margin: const EdgeInsets.only(bottom: 12),
                        child: ListTile(
                          leading: Text(p.imageEmoji, style: const TextStyle(fontSize: 32)),
                          title: Text(p.name, style: const TextStyle(fontWeight: FontWeight.bold)),
                          subtitle: Text('${p.price.toStringAsFixed(0)} ج.س · المتوفر: ${p.stockQty}'),
                          trailing: FilledButton.tonal(
                            onPressed: p.stockQty > 0 ? () => _addToCart(p) : null,
                            child: const Text('أضف'),
                          ),
                        ),
                      ),
                    ),
                  ],
                ),
    );
  }
}

class CartScreen extends StatefulWidget {
  final HolaApiService api;
  final List<CartEntry> cart;
  final VoidCallback onCartChanged;
  final ValueChanged<OrderSummary> onOrderCreated;

  const CartScreen({
    super.key,
    required this.api,
    required this.cart,
    required this.onCartChanged,
    required this.onOrderCreated,
  });

  @override
  State<CartScreen> createState() => _CartScreenState();
}

class _CartScreenState extends State<CartScreen> {
  final _nameCtrl = TextEditingController();
  final _phoneCtrl = TextEditingController();
  final _addrCtrl = TextEditingController();
  String _fulfillment = 'delivery';
  bool _submitting = false;

  double get _subtotal => widget.cart.fold(0, (s, e) => s + e.product.price * e.quantity);
  double get _deliveryFee => _fulfillment == 'delivery' && widget.cart.isNotEmpty ? 1500 : 0;

  Future<void> _submitOrder() async {
    if (_nameCtrl.text.trim().isEmpty || _phoneCtrl.text.trim().isEmpty) return;
    if (_fulfillment == 'delivery' && _addrCtrl.text.trim().isEmpty) return;

    setState(() => _submitting = true);
    try {
      final order = await widget.api.createOrder(
        customerName: _nameCtrl.text.trim(),
        customerPhone: _phoneCtrl.text.trim(),
        fulfillmentType: _fulfillment,
        deliveryAddress: _addrCtrl.text.trim(),
        items: widget.cart
            .map(
              (e) => {
                'product_id': e.product.id,
                'quantity': e.quantity,
                'gift_wrap': e.giftWrap,
                'greeting_card': e.greetingCard,
              },
            )
            .toList(),
      );
      widget.onOrderCreated(order);
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text('$e')));
      }
    } finally {
      if (mounted) setState(() => _submitting = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    if (widget.cart.isEmpty) {
      return const Center(child: Text('سلة المشتريات فارغة 🎁'));
    }
    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        ...widget.cart.map(
          (e) => Card(
            child: ListTile(
              title: Text(e.product.name),
              subtitle: Text('${e.product.price.toStringAsFixed(0)} ج.س × ${e.quantity}'),
              trailing: IconButton(
                icon: const Icon(Icons.delete_outline),
                onPressed: () {
                  widget.cart.remove(e);
                  widget.onCartChanged();
                },
              ),
            ),
          ),
        ),
        const SizedBox(height: 16),
        SegmentedButton<String>(
          segments: const [
            ButtonSegment(value: 'delivery', label: Text('توصيل')),
            ButtonSegment(value: 'pickup', label: Text('استلام من المتجر')),
          ],
          selected: {_fulfillment},
          onSelectionChanged: (s) => setState(() => _fulfillment = s.first),
        ),
        const SizedBox(height: 12),
        TextField(controller: _nameCtrl, decoration: const InputDecoration(labelText: 'الاسم الكامل', border: OutlineInputBorder())),
        const SizedBox(height: 10),
        TextField(controller: _phoneCtrl, decoration: const InputDecoration(labelText: 'رقم الهاتف', border: OutlineInputBorder())),
        if (_fulfillment == 'delivery') ...[
          const SizedBox(height: 10),
          TextField(controller: _addrCtrl, decoration: const InputDecoration(labelText: 'عنوان التوصيل', border: OutlineInputBorder())),
        ],
        const SizedBox(height: 16),
        Text('الإجمالي: ${(_subtotal + _deliveryFee).toStringAsFixed(0)} ج.س',
            style: const TextStyle(fontSize: 18, fontWeight: FontWeight.bold)),
        const SizedBox(height: 12),
        FilledButton(
          onPressed: _submitting ? null : _submitOrder,
          child: Text(_submitting ? 'جاري التأكيد...' : 'تأكيد الطلب'),
        ),
      ],
    );
  }
}

class TrackOrderScreen extends StatefulWidget {
  final HolaApiService api;
  const TrackOrderScreen({super.key, required this.api});

  @override
  State<TrackOrderScreen> createState() => _TrackOrderScreenState();
}

class _TrackOrderScreenState extends State<TrackOrderScreen> {
  final _ctrl = TextEditingController();
  OrderSummary? _order;
  String? _error;

  Future<void> _track() async {
    setState(() {
      _order = null;
      _error = null;
    });
    try {
      final result = await widget.api.trackOrder(_ctrl.text);
      setState(() => _order = result);
    } catch (_) {
      setState(() => _error = 'لم يتم العثور على طلب بهذا الرقم');
    }
  }

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.all(16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          TextField(
            controller: _ctrl,
            decoration: const InputDecoration(
              labelText: 'رقم الطلب (مثال: HL-10021)',
              border: OutlineInputBorder(),
            ),
          ),
          const SizedBox(height: 12),
          FilledButton(onPressed: _track, child: const Text('تتبع الطلب')),
          const SizedBox(height: 20),
          if (_error != null) Text(_error!, style: const TextStyle(color: Colors.red)),
          if (_order != null)
            Card(
              child: Padding(
                padding: const EdgeInsets.all(16),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text('طلب رقم: ${_order!.orderNumber}', style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 16)),
                    const SizedBox(height: 6),
                    Text('العميل: ${_order!.customerName}'),
                    Text('الحالة: ${_order!.status}'),
                    Text('الإجمالي: ${_order!.totalAmount.toStringAsFixed(0)} ج.س'),
                  ],
                ),
              ),
            ),
        ],
      ),
    );
  }
}
