import 'package:flutter/material.dart';
import 'api_service.dart';
import 'models.dart';

void main() {
  runApp(const HolaGiftsApp());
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
  final List<ProductItem> _cart = [];
  List<CategoryItem> _categories = [];
  List<ProductItem> _products = [];
  int? _selectedCategoryId;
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
    } catch (e) {
      setState(() => _error = 'تعذر الاتصال بالـ Backend. تأكد من تشغيل FastAPI على المنفذ 8000.');
    } finally {
      setState(() => _loading = false);
    }
  }

  void _addToCart(ProductItem product) {
    setState(() => _cart.add(product));
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(content: Text('تمت إضافة "${product.name}" إلى السلة')),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Hola Gifts · هولا للهدايا'),
        actions: [
          Stack(
            alignment: Alignment.topRight,
            children: [
              IconButton(
                icon: const Icon(Icons.shopping_cart_outlined),
                onPressed: () {
                  ScaffoldMessenger.of(context).showSnackBar(
                    SnackBar(content: Text('عدد المنتجات في السلة: ${_cart.length}')),
                  );
                },
              ),
              if (_cart.isNotEmpty)
                CircleAvatar(
                  radius: 9,
                  backgroundColor: const Color(0xFFE91E63),
                  child: Text(
                    '${_cart.length}',
                    style: const TextStyle(color: Colors.white, fontSize: 11),
                  ),
                ),
            ],
          ),
        ],
      ),
      body: RefreshIndicator(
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
      ),
    );
  }
}
