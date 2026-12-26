const API_BASE = "http://127.0.0.1:8000";
const WHATSAPP_NUMBER = "0965317736"; // استبدلها برقم واتساب المتجر الفعلي
const DELIVERY_FEE = 1500;
const WRAP_FEE = 1000;
const STORAGE_KEY = "hola_gifts_state_v1";
const AUTH_KEY = "hola_gifts_auth_v1";

const DEFAULT_CATEGORIES = [
  { id: 1, name_ar: "بوكسات الهدايا", slug: "gift-boxes", icon: "🎁" },
  { id: 2, name_ar: "الورود والباقات", slug: "flowers", icon: "🌹" },
  { id: 3, name_ar: "العطور", slug: "perfumes", icon: "✨" },
  { id: 4, name_ar: "الشوكولاتة", slug: "chocolates", icon: "🍫" },
  { id: 5, name_ar: "إكسسوارات وهدايا", slug: "accessories", icon: "🎀" },
];

const DEFAULT_PRODUCTS = [
  {
    id: 1,
    category_id: 1,
    name: "بوكس السعادة الملكي",
    description: "بوكس هدايا فاخر يضم عطر ناعم، شوكولاتة بلجيكية، وبطاقة إهداء مكتوبة بعناية.",
    price: 14500,
    old_price: 17000,
    stock_qty: 12,
    image_emoji: "🎁",
    badge: "الأكثر مبيعاً",
    accent: "pink",
  },
  {
    id: 2,
    category_id: 2,
    name: "باقة الورد الوردي الفاخرة",
    description: "تنسيق أنيق من الورد الجوري الوردي مع تغليف حريري وشريط ستان أزرق.",
    price: 9500,
    old_price: null,
    stock_qty: 18,
    image_emoji: "💐",
    badge: "توصيل سريع",
    accent: "blue",
  },
  {
    id: 3,
    category_id: 3,
    name: "طقم عطر هولا سيجنتشر",
    description: "عطر زهري فاخر يدوم طويلاً داخل علبة إهداء أنيقة مناسبة لكل المناسبات.",
    price: 18500,
    old_price: 21000,
    stock_qty: 7,
    image_emoji: "🧴",
    badge: "خصم خاص",
    accent: "dark",
  },
  {
    id: 4,
    category_id: 4,
    name: "صندوق الشوكولاتة البلجيكية",
    description: "تشكيلة مميزة من 24 قطعة شوكولاتة فاخرة بنكهات البندق والكراميل.",
    price: 8200,
    old_price: null,
    stock_qty: 25,
    image_emoji: "🍫",
    badge: null,
    accent: "pink",
  },
  {
    id: 5,
    category_id: 1,
    name: "بوكس عيد الميلاد المميز",
    description: "هدية متكاملة لأعياد الميلاد مع بالون هيليوم، مج حراري، وشوكولاتة.",
    price: 12000,
    old_price: 13800,
    stock_qty: 10,
    image_emoji: "🎂",
    badge: "جديد",
    accent: "blue",
  },
  {
    id: 6,
    category_id: 5,
    name: "طقم ساعة وإسوارة هدايا",
    description: "طقم إكسسوارات أنيق بتصميم عصري داخل علبة مخملية جاهزة للإهداء.",
    price: 16500,
    old_price: null,
    stock_qty: 4,
    image_emoji: "⌚",
    badge: "كمية محدودة",
    accent: "dark",
  },
];

const DEFAULT_ORDERS = [
  {
    id: 101,
    order_number: "HL-10021",
    customer_name: "سارة عثمان",
    customer_phone: "0912001122",
    fulfillment_type: "delivery",
    delivery_address: "الخرطوم - الرياض - شارع المشتل",
    payment_method: "cod",
    delivery_fee: 1500,
    wrap_fee: 1000,
    subtotal: 14500,
    total_amount: 17000,
    status: "preparing",
    created_at: new Date().toISOString(),
    items: [
      { product_name: "بوكس السعادة الملكي", quantity: 1, gift_wrap: "تغليف وردي فاخر", greeting_card: "كل عام وأنتِ بخير" },
    ],
  },
  {
    id: 102,
    order_number: "HL-10022",
    customer_name: "محمد خالد",
    customer_phone: "0998877665",
    fulfillment_type: "pickup",
    delivery_address: null,
    payment_method: "bank_transfer",
    delivery_fee: 0,
    wrap_fee: 0,
    subtotal: 9500,
    total_amount: 9500,
    status: "ready_for_pickup",
    created_at: new Date().toISOString(),
    items: [{ product_name: "باقة الورد الوردي الفاخرة", quantity: 1, gift_wrap: "بدون تغليف", greeting_card: "" }],
  },
];

const STATUS_LABELS = {
  pending: "قيد الانتظار",
  confirmed: "تم التأكيد",
  preparing: "قيد التجهيز",
  ready: "جاهز",
  out_for_delivery: "في الطريق إليك",
  ready_for_pickup: "جاهز للاستلام من المتجر",
  delivered: "تم التوصيل",
  picked_up: "تم الاستلام",
  cancelled: "ملغي",
};

const DELIVERY_FLOW = ["pending", "confirmed", "preparing", "ready", "out_for_delivery", "delivered"];
const PICKUP_FLOW = ["pending", "confirmed", "preparing", "ready_for_pickup", "picked_up"];

let state = loadState();
let authState = loadAuth();
let apiOnline = false;
let selectedCategory = "all";
let searchQuery = "";
let currentRole = authState.user ? authState.user.role : "customer";
let pendingImageDataUrl = null;
let pendingImageFilename = "";

function resolveImageUrl(url) {
  if (!url) return "";
  if (url.startsWith("/uploads/")) return `${API_BASE}${url}`;
  return url;
}

function productMediaHtml(p) {
  const imgUrl = resolveImageUrl(p.image_url || PRODUCT_IMAGES[p.name]);
  if (imgUrl) {
    return `<img src="${imgUrl}" alt="${p.name}" loading="lazy" />`;
  }
  return `<span>${p.image_emoji || "🎁"}</span>`;
}

function loadAuth() {
  try {
    const raw = localStorage.getItem(AUTH_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  return { token: null, user: null };
}

function saveAuth() {
  localStorage.setItem(AUTH_KEY, JSON.stringify(authState));
}

function authHeaders(extra = {}) {
  return authState.token
    ? { ...extra, Authorization: `Bearer ${authState.token}` }
    : { ...extra };
}

function updateAuthUI() {
  const btn = document.getElementById("authBtn");
  const roleSelect = document.getElementById("roleSelect");
  if (authState.user) {
    btn.textContent = `خروج (${authState.user.full_name})`;
    currentRole = authState.user.role;
    roleSelect.value = currentRole;
  } else {
    btn.textContent = "تسجيل الدخول";
  }
}

function buildWhatsAppUrl(order) {
  const itemsText = (order.items || [])
    .map((i) => `• ${i.product_name} × ${i.quantity}${i.gift_wrap && i.gift_wrap !== "بدون تغليف" ? ` (${i.gift_wrap})` : ""}${i.greeting_card ? ` — بطاقة: "${i.greeting_card}"` : ""}`)
    .join("\n");
  const method = order.fulfillment_type === "pickup" ? "استلام من المتجر" : `توصيل إلى: ${order.delivery_address || "-"}`;
  const msg = `مرحباً Hola Gifts 🎁\nطلب جديد رقم: ${order.order_number}\nالاسم: ${order.customer_name}\nالهاتف: ${order.customer_phone}\nطريقة الاستلام: ${method}\n\nالمنتجات:\n${itemsText}\n\nالإجمالي: ${fmt(order.total_amount)}`;
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`;
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        categories: parsed.categories || DEFAULT_CATEGORIES,
        products: parsed.products || DEFAULT_PRODUCTS,
        orders: parsed.orders || DEFAULT_ORDERS,
        cart: parsed.cart || [],
      };
    }
  } catch {}
  return {
    categories: DEFAULT_CATEGORIES,
    products: DEFAULT_PRODUCTS,
    orders: DEFAULT_ORDERS,
    cart: [],
  };
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function fmt(num) {
  return `${Number(num || 0).toLocaleString("en-US")} ج.س`;
}

function toast(msg) {
  const el = document.getElementById("toast");
  el.textContent = msg;
  el.classList.remove("hidden");
  clearTimeout(window.__toastTimer);
  window.__toastTimer = setTimeout(() => el.classList.add("hidden"), 2800);
}

function categoryName(id) {
  const c = state.categories.find((x) => Number(x.id) === Number(id));
  return c ? c.name_ar : "هدايا عامة";
}

async function tryConnectBackend() {
  const badge = document.getElementById("apiBadge");
  try {
    const res = await fetch(`${API_BASE}/`);
    if (!res.ok) return;
    apiOnline = true;
    badge.textContent = "متصل بالـ Backend";
    badge.classList.add("online");
    const [cats, prods] = await Promise.all([
      fetch(`${API_BASE}/api/categories`).then((r) => r.json()),
      fetch(`${API_BASE}/api/products`).then((r) => r.json()),
    ]);
    if (Array.isArray(cats) && cats.length) state.categories = cats;
    if (Array.isArray(prods) && prods.length) state.products = prods;

    if (authState.token && ["admin", "staff"].includes(currentRole)) {
      const ordsRes = await fetch(`${API_BASE}/api/orders`, { headers: authHeaders() });
      if (ordsRes.ok) state.orders = await ordsRes.json();
    }
    renderAll();
  } catch {
    apiOnline = false;
  }
}

/* Navigation */
function switchView(viewName) {
  document.querySelectorAll(".view").forEach((v) => v.classList.remove("active"));
  document.querySelectorAll(".nav-btn").forEach((b) => b.classList.toggle("active", b.dataset.view === viewName));
  const target = document.getElementById(`view-${viewName}`);
  if (target) target.classList.add("active");
  window.scrollTo({ top: 0, behavior: "smooth" });
  if (viewName === "admin") renderAdmin();
  if (viewName === "track") renderRecentOrders();
}

/* Storefront Rendering */
function renderCategories() {
  const wrap = document.getElementById("categoryChips");
  const allBtn = `<button class="chip ${selectedCategory === "all" ? "active" : ""}" data-cat="all">✨ الكل</button>`;
  const items = state.categories
    .map(
      (c) =>
        `<button class="chip ${String(selectedCategory) === String(c.id) ? "active" : ""}" data-cat="${c.id}">${c.icon || "🎁"} ${c.name_ar}</button>`
    )
    .join("");
  wrap.innerHTML = allBtn + items;
  wrap.querySelectorAll(".chip").forEach((btn) => {
    btn.addEventListener("click", () => {
      selectedCategory = btn.dataset.cat;
      renderCategories();
      renderProducts();
    });
  });
}

const PRODUCT_IMAGES = {
  "بوكس السعادة الملكي": "images/royal-gift-box.svg",
  "باقة الورد الوردي الفاخرة": "images/pink-rose-bouquet.svg",
  "طقم عطر هولا سيجنتشر": "images/perfume-gift-set.svg",
  "صندوق الشوكولاتة البلجيكية": "images/belgian-chocolate.svg",
  "بوكس عيد الميلاد المميز": "images/birthday-box.svg",
  "طقم ساعة وإسوارة هدايا": "images/watch-set.svg",
};

function renderProducts() {
  const grid = document.getElementById("productGrid");
  const q = searchQuery.trim().toLowerCase();
  const filtered = state.products.filter((p) => {
    const matchCat = selectedCategory === "all" || String(p.category_id) === String(selectedCategory);
    const matchSearch = !q || p.name.toLowerCase().includes(q) || (p.description || "").toLowerCase().includes(q);
    return matchCat && matchSearch;
  });

  if (!filtered.length) {
    grid.innerHTML = `<div class="kpi-card" style="grid-column:1/-1;text-align:center;">لا توجد منتجات مطابقة لبحثك حالياً.</div>`;
    return;
  }

  grid.innerHTML = filtered
    .map((p) => {
      const stockClass = p.stock_qty <= 0 ? "out" : p.stock_qty <= 5 ? "low" : "";
      const stockText = p.stock_qty <= 0 ? "نفد المخزون" : p.stock_qty <= 5 ? `متبقي ${p.stock_qty}` : "متوفر";
      return `
        <article class="product-card">
          <div class="product-media ${p.accent || "pink"}">
            ${p.badge ? `<span class="product-badge">${p.badge}</span>` : ""}
            ${productMediaHtml(p)}
          </div>
          <div class="product-body">
            <span class="product-cat">${categoryName(p.category_id)}</span>
            <h3>${p.name}</h3>
            <p>${p.description || ""}</p>
            <div class="product-meta">
              <div>
                <span class="price">${fmt(p.price)}</span>
                ${p.old_price ? `<span class="old-price">${fmt(p.old_price)}</span>` : ""}
              </div>
              <span class="stock-tag ${stockClass}">${stockText}</span>
            </div>
            <div class="product-actions">
              <button class="btn btn-primary btn-sm" onclick="openProductModal(${p.id})" ${p.stock_qty <= 0 ? "disabled" : ""}>تخصيص وإضافة</button>
              <button class="btn btn-outline btn-sm" onclick="quickAdd(${p.id})" title="إضافة سريعة" ${p.stock_qty <= 0 ? "disabled" : ""}>+ سلة</button>
            </div>
          </div>
        </article>
      `;
    })
    .join("");
}

/* Product Customization Modal */
window.openProductModal = function (productId) {
  const p = state.products.find((x) => Number(x.id) === Number(productId));
  if (!p) return;
  const content = document.getElementById("productModalContent");
  content.innerHTML = `
    <div class="product-media ${p.accent || "pink"}" style="border-radius:16px;margin-bottom:16px;height:210px;">
      ${productMediaHtml(p)}
    </div>
    <span class="product-cat">${categoryName(p.category_id)}</span>
    <h2 style="margin:4px 0 8px;">${p.name}</h2>
    <p style="color:var(--muted);margin-top:0;">${p.description || ""}</p>
    <div class="price" style="margin-bottom:16px;">${fmt(p.price)}</div>
    <form id="customizeForm" class="form-grid" style="margin-top:0;">
      <div class="field">
        <label for="optQty">الكمية</label>
        <input id="optQty" type="number" min="1" max="${Math.max(1, p.stock_qty)}" value="1" />
      </div>
      <div class="field">
        <label for="optWrap">خيار التغليف</label>
        <select id="optWrap">
          <option value="بدون تغليف">بدون تغليف (مجاني)</option>
          <option value="تغليف وردي فاخر">تغليف وردي فاخر (+1,000 ج.س)</option>
          <option value="تغليف أزرق ملكي">تغليف أزرق ملكي (+1,000 ج.س)</option>
        </select>
      </div>
      <div class="field full">
        <label for="optCard">رسالة تهنئة على البطاقة (اختياري)</label>
        <textarea id="optCard" rows="2" placeholder="اكتب رسالتك لصاحب الهدية..."></textarea>
      </div>
      <div class="field full">
        <button type="submit" class="btn btn-primary btn-block">أضف إلى السلة 🛒</button>
      </div>
    </form>
  `;
  document.getElementById("productModal").classList.remove("hidden");
  document.getElementById("customizeForm").addEventListener("submit", (e) => {
    e.preventDefault();
    addToCart(p, Number(document.getElementById("optQty").value) || 1, document.getElementById("optWrap").value, document.getElementById("optCard").value.trim());
    document.getElementById("productModal").classList.add("hidden");
    openCart();
  });
};

window.quickAdd = function (productId) {
  const p = state.products.find((x) => Number(x.id) === Number(productId));
  if (!p) return;
  addToCart(p, 1, "بدون تغليف", "");
  toast(`تمت إضافة "${p.name}" للسلة`);
};

function addToCart(product, quantity, giftWrap, greetingCard) {
  const existing = state.cart.find(
    (c) => c.product_id === product.id && c.gift_wrap === giftWrap && c.greeting_card === greetingCard
  );
  if (existing) {
    existing.quantity += quantity;
  } else {
    state.cart.push({
      product_id: product.id,
      name: product.name,
      price: Number(product.price),
      image_emoji: product.image_emoji || "🎁",
      quantity,
      gift_wrap: giftWrap,
      greeting_card: greetingCard,
    });
  }
  saveState();
  renderCart();
}

function getCartTotals() {
  const subtotal = state.cart.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const wrapFee = state.cart.reduce(
    (sum, i) => sum + (i.gift_wrap && i.gift_wrap !== "بدون تغليف" ? WRAP_FEE * i.quantity : 0),
    0
  );
  return { subtotal, wrapFee };
}

function renderCart() {
  const count = state.cart.reduce((sum, i) => sum + i.quantity, 0);
  document.getElementById("cartCount").textContent = count;
  const wrap = document.getElementById("cartItems");
  const { subtotal, wrapFee } = getCartTotals();
  document.getElementById("cartSubtotal").textContent = fmt(subtotal);
  document.getElementById("cartWrapFee").textContent = fmt(wrapFee);
  document.getElementById("goCheckoutBtn").disabled = state.cart.length === 0;

  if (!state.cart.length) {
    wrap.innerHTML = `<p style="text-align:center;color:var(--muted);margin-top:40px;">السلة فارغة حالياً 🎁<br/>اختر هديتك المفضلة وأضفها هنا.</p>`;
    return;
  }

  wrap.innerHTML = state.cart
    .map(
      (item, idx) => `
      <div class="cart-item">
        <div class="cart-item-top">
          <span>${item.image_emoji} ${item.name}</span>
          <span>${fmt(item.price * item.quantity)}</span>
        </div>
        <div class="cart-item-meta">
          <div>التغليف: ${item.gift_wrap}</div>
          ${item.greeting_card ? `<div>البطاقة: "${item.greeting_card}"</div>` : ""}
        </div>
        <div class="qty-row">
          <div class="qty-ctrl">
            <button onclick="updateCartQty(${idx}, -1)">-</button>
            <strong>${item.quantity}</strong>
            <button onclick="updateCartQty(${idx}, 1)">+</button>
          </div>
          <button class="btn btn-sm btn-danger" onclick="removeCartItem(${idx})">حذف</button>
        </div>
      </div>
    `
    )
    .join("");
}

window.updateCartQty = function (idx, delta) {
  if (!state.cart[idx]) return;
  state.cart[idx].quantity += delta;
  if (state.cart[idx].quantity <= 0) state.cart.splice(idx, 1);
  saveState();
  renderCart();
};

window.removeCartItem = function (idx) {
  state.cart.splice(idx, 1);
  saveState();
  renderCart();
};

function openCart() {
  document.getElementById("cartDrawer").classList.add("open");
  document.getElementById("cartOverlay").classList.remove("hidden");
}

function closeCart() {
  document.getElementById("cartDrawer").classList.remove("open");
  document.getElementById("cartOverlay").classList.add("hidden");
}

/* Checkout */
function updateCheckoutSummary() {
  const fulfillment = document.querySelector('input[name="fulfillment"]:checked').value;
  document.getElementById("addressFieldWrap").classList.toggle("hidden", fulfillment === "pickup");
  document.getElementById("custAddress").required = fulfillment === "delivery";

  const { subtotal, wrapFee } = getCartTotals();
  const deliveryFee = fulfillment === "delivery" ? DELIVERY_FEE : 0;
  const total = subtotal + wrapFee + deliveryFee;

  document.getElementById("checkoutSummary").innerHTML = `
    <div class="summary-line"><span>قيمة المنتجات</span><strong>${fmt(subtotal)}</strong></div>
    <div class="summary-line"><span>رسوم التغليف</span><strong>${fmt(wrapFee)}</strong></div>
    <div class="summary-line"><span>${fulfillment === "delivery" ? "رسوم التوصيل" : "استلام من المتجر"}</span><strong>${fmt(deliveryFee)}</strong></div>
    <hr style="border:0;border-top:1px solid #cbd5e1;margin:8px 0;" />
    <div class="summary-line" style="font-size:16px;color:var(--pink);"><span>الإجمالي النهائي</span><strong>${fmt(total)}</strong></div>
  `;
}

async function handleCheckoutSubmit(e) {
  e.preventDefault();
  if (!state.cart.length) return;
  const fulfillment = document.querySelector('input[name="fulfillment"]:checked').value;
  const { subtotal, wrapFee } = getCartTotals();
  const deliveryFee = fulfillment === "delivery" ? DELIVERY_FEE : 0;

  const payload = {
    customer_name: document.getElementById("custName").value.trim(),
    customer_phone: document.getElementById("custPhone").value.trim(),
    fulfillment_type: fulfillment,
    delivery_address: fulfillment === "delivery" ? document.getElementById("custAddress").value.trim() : null,
    payment_method: document.getElementById("payMethod").value,
    notes: document.getElementById("orderNotes").value.trim(),
    items: state.cart.map((c) => ({
      product_id: c.product_id,
      quantity: c.quantity,
      gift_wrap: c.gift_wrap,
      greeting_card: c.greeting_card,
    })),
  };

  let createdOrder = null;
  if (apiOnline) {
    try {
      const res = await fetch(`${API_BASE}/api/orders`, {
        method: "POST",
        headers: authHeaders({ "Content-Type": "application/json" }),
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const err = await res.json();
        toast(err.detail || "حدث خطأ أثناء تأكيد الطلب");
        return;
      }
      createdOrder = await res.json();
    } catch {
      apiOnline = false;
    }
  }

  if (!createdOrder) {
    createdOrder = {
      id: Date.now(),
      order_number: `HL-${Math.floor(10000 + Math.random() * 90000)}`,
      ...payload,
      delivery_fee: deliveryFee,
      wrap_fee: wrapFee,
      subtotal,
      total_amount: subtotal + wrapFee + deliveryFee,
      status: "pending",
      created_at: new Date().toISOString(),
      items: state.cart.map((c) => ({
        product_name: c.name,
        quantity: c.quantity,
        gift_wrap: c.gift_wrap,
        greeting_card: c.greeting_card,
      })),
    };
    state.cart.forEach((ci) => {
      const p = state.products.find((x) => x.id === ci.product_id);
      if (p) p.stock_qty = Math.max(0, p.stock_qty - ci.quantity);
    });
  }

  state.orders.unshift(createdOrder);
  state.cart = [];
  saveState();
  renderAll();
  document.getElementById("checkoutModal").classList.add("hidden");
  document.getElementById("checkoutForm").reset();
  toast(`تم تأكيد طلبك بنجاح! رقم الطلب: ${createdOrder.order_number}`);
  switchView("track");
  document.getElementById("trackInput").value = createdOrder.order_number;
  renderOrderTrackResult(createdOrder);
}

/* Order Tracking */
function renderRecentOrders() {
  const wrap = document.getElementById("recentOrdersList");
  wrap.innerHTML = state.orders
    .slice(0, 6)
    .map(
      (o) => `
      <div class="mini-order" onclick="selectTrackOrder('${o.order_number}')">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <strong>${o.order_number}</strong>
          <span class="status-badge ${o.status}">${STATUS_LABELS[o.status] || o.status}</span>
        </div>
        <div style="font-size:13px;color:var(--muted);margin-top:6px;">
          ${o.customer_name} · ${o.fulfillment_type === "delivery" ? "🚚 توصيل" : "🏬 استلام من المتجر"}
        </div>
        <strong style="color:var(--pink);font-size:14px;">${fmt(o.total_amount)}</strong>
      </div>
    `
    )
    .join("");
}

window.selectTrackOrder = function (orderNumber) {
  document.getElementById("trackInput").value = orderNumber;
  const order = state.orders.find((o) => o.order_number.toUpperCase() === orderNumber.toUpperCase());
  if (order) renderOrderTrackResult(order);
};

function renderOrderTrackResult(order) {
  const wrap = document.getElementById("trackResult");
  const flow = order.fulfillment_type === "pickup" ? PICKUP_FLOW : DELIVERY_FLOW;
  const curIdx = flow.indexOf(order.status);

  wrap.innerHTML = `
    <div style="margin-top:22px;padding-top:18px;border-top:1px solid var(--border);">
      <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:10px;align-items:center;">
        <div>
          <h3 style="margin:0;">طلب رقم: ${order.order_number}</h3>
          <span style="font-size:13px;color:var(--muted);">${order.customer_name} · ${order.fulfillment_type === "delivery" ? `توصيل إلى: ${order.delivery_address || "-"}` : "استلام من المتجر"}</span>
        </div>
        <span class="status-badge ${order.status}">${STATUS_LABELS[order.status] || order.status}</span>
      </div>
      <div class="timeline">
        ${flow
          .map((step, i) => {
            const cls = i < curIdx ? "done" : i === curIdx ? "current" : "";
            return `<div class="timeline-step ${cls}">${STATUS_LABELS[step] || step}</div>`;
          })
          .join("")}
      </div>
      <div style="margin-top:16px;display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;">
        <div style="font-size:14px;">
          <strong>الإجمالي:</strong> <span style="color:var(--pink);font-weight:800;">${fmt(order.total_amount)}</span>
        </div>
        <a class="btn btn-whatsapp btn-sm" href="${buildWhatsAppUrl(order)}" target="_blank" rel="noopener">
          📲 إرسال الطلب عبر واتساب
        </a>
      </div>
    </div>
  `;
}

/* Admin Dashboard */
function renderAdmin() {
  const canEdit = currentRole === "admin" || currentRole === "staff";
  const isAdmin = currentRole === "admin";
  document.getElementById("adminAccessBanner").classList.toggle("hidden", canEdit);
  document.getElementById("openAddProductBtn").disabled = !isAdmin;

  const totalProducts = state.products.length;
  const pendingOrders = state.orders.filter((o) => o.status === "pending" || o.status === "confirmed").length;
  const preparingOrders = state.orders.filter((o) => ["preparing", "ready", "out_for_delivery", "ready_for_pickup"].includes(o.status)).length;
  const completedOrders = state.orders.filter((o) => ["delivered", "picked_up"].includes(o.status)).length;
  const revenue = state.orders.filter((o) => o.status !== "cancelled").reduce((s, o) => s + Number(o.total_amount || 0), 0);

  document.getElementById("kpiGrid").innerHTML = `
    <div class="kpi-card"><span>إجمالي المنتجات</span><strong>${totalProducts}</strong></div>
    <div class="kpi-card pink"><span>طلبات جديدة</span><strong>${pendingOrders}</strong></div>
    <div class="kpi-card blue"><span>قيد التجهيز / التوصيل</span><strong>${preparingOrders}</strong></div>
    <div class="kpi-card"><span>طلبات مكتملة</span><strong>${completedOrders}</strong></div>
    <div class="kpi-card pink"><span>إجمالي المبيعات</span><strong>${fmt(revenue)}</strong></div>
  `;

  // Orders distribution chart
  const chartEl = document.getElementById("ordersChart");
  if (chartEl) {
    const total = Math.max(1, state.orders.length);
    const groups = [
      { label: "طلبات جديدة", count: pendingOrders },
      { label: "قيد التجهيز / التوصيل", count: preparingOrders },
      { label: "مكتملة", count: completedOrders },
      { label: "ملغاة", count: state.orders.filter((o) => o.status === "cancelled").length },
    ];
    chartEl.innerHTML = groups
      .map(
        (g) => `
        <div class="bar-row">
          <span>${g.label}</span>
          <div class="bar-track"><div class="bar-fill" style="width:${Math.round((g.count / total) * 100)}%"></div></div>
          <strong>${g.count}</strong>
        </div>
      `
      )
      .join("");
  }

  // Orders Table
  document.getElementById("adminOrdersBody").innerHTML = state.orders
    .map(
      (o) => `
      <tr>
        <td><strong>${o.order_number}</strong></td>
        <td>${o.customer_name}<br/><small style="color:var(--muted);">${o.customer_phone}</small></td>
        <td>${o.fulfillment_type === "delivery" ? "🚚 توصيل" : "🏬 استلام"}</td>
        <td><strong>${fmt(o.total_amount)}</strong></td>
        <td><span class="status-badge ${o.status}">${STATUS_LABELS[o.status] || o.status}</span></td>
        <td>
          <select class="role-select" onchange="updateOrderStatus(${o.id}, this.value)" ${!canEdit ? "disabled" : ""}>
            ${Object.entries(STATUS_LABELS)
              .map(([k, v]) => `<option value="${k}" ${o.status === k ? "selected" : ""}>${v}</option>`)
              .join("")}
          </select>
        </td>
      </tr>
    `
    )
    .join("");

  // Products Table
  document.getElementById("adminProductsBody").innerHTML = state.products
    .map(
      (p) => {
        const thumbUrl = resolveImageUrl(p.image_url || PRODUCT_IMAGES[p.name]);
        const media = thumbUrl
          ? `<img src="${thumbUrl}" alt="${p.name}" class="table-thumb" />`
          : `${p.image_emoji || "🎁"} `;
        return `
      <tr>
        <td>${media}<strong>${p.name}</strong></td>
        <td>${categoryName(p.category_id)}</td>
        <td>${fmt(p.price)}</td>
        <td>${p.stock_qty}</td>
        <td><span class="stock-tag ${p.stock_qty <= 0 ? "out" : p.stock_qty <= 5 ? "low" : ""}">${p.stock_qty <= 0 ? "نفد" : p.stock_qty <= 5 ? "منخفض" : "متوفر"}</span></td>
        <td>
          <button class="btn btn-sm btn-outline" onclick="openEditProduct(${p.id})" ${!isAdmin ? "disabled" : ""}>تعديل</button>
          <button class="btn btn-sm btn-danger" onclick="deleteProduct(${p.id})" ${!isAdmin ? "disabled" : ""}>حذف</button>
        </td>
      </tr>
    `;
      }
    )
    .join("");
}

window.updateOrderStatus = async function (orderId, status) {
  const order = state.orders.find((o) => Number(o.id) === Number(orderId));
  if (!order) return;
  if (apiOnline) {
    try {
      const res = await fetch(`${API_BASE}/api/orders/${orderId}/status`, {
        method: "PATCH",
        headers: authHeaders({ "Content-Type": "application/json" }),
        body: JSON.stringify({ status }),
      });
      if (res.status === 401 || res.status === 403) {
        toast("يرجى تسجيل الدخول بحساب Staff أو Admin لتحديث الطلب");
        return;
      }
    } catch {}
  }
  order.status = status;
  saveState();
  renderAdmin();
  renderRecentOrders();
  toast(`تم تحديث حالة الطلب ${order.order_number} إلى: ${STATUS_LABELS[status]}`);
};

function populateCategorySelect() {
  document.getElementById("prodCategory").innerHTML = state.categories
    .map((c) => `<option value="${c.id}">${c.icon || "🎁"} ${c.name_ar}</option>`)
    .join("");
}

function showImagePreview(src) {
  const wrap = document.getElementById("prodImagePreviewWrap");
  const img = document.getElementById("prodImagePreview");
  if (src) {
    img.src = resolveImageUrl(src);
    wrap.classList.remove("hidden");
  } else {
    img.src = "";
    wrap.classList.add("hidden");
  }
}

window.openEditProduct = function (id) {
  const p = state.products.find((x) => Number(x.id) === Number(id));
  if (!p) return;
  populateCategorySelect();
  pendingImageDataUrl = null;
  pendingImageFilename = "";
  document.getElementById("productFormTitle").textContent = "تعديل المنتج";
  document.getElementById("prodId").value = p.id;
  document.getElementById("prodName").value = p.name;
  document.getElementById("prodCategory").value = p.category_id;
  document.getElementById("prodEmoji").value = p.image_emoji || "🎁";
  document.getElementById("prodPrice").value = p.price;
  document.getElementById("prodStock").value = p.stock_qty;
  document.getElementById("prodDesc").value = p.description || "";
  document.getElementById("prodImageFile").value = "";
  document.getElementById("prodImageUrl").value = p.image_url || "";
  showImagePreview(p.image_url || PRODUCT_IMAGES[p.name] || "");
  document.getElementById("productFormModal").classList.remove("hidden");
};

window.deleteProduct = async function (id) {
  if (!confirm("هل أنت متأكد من حذف هذا المنتج؟")) return;
  if (apiOnline) {
    try {
      const res = await fetch(`${API_BASE}/api/products/${id}`, {
        method: "DELETE",
        headers: authHeaders(),
      });
      if (res.status === 401 || res.status === 403) {
        toast("الحذف متاح للمدير (Admin) فقط — يرجى تسجيل الدخول");
        return;
      }
    } catch {}
  }
  state.products = state.products.filter((p) => Number(p.id) !== Number(id));
  saveState();
  renderAll();
  toast("تم حذف المنتج");
};

async function handleProductFormSubmit(e) {
  e.preventDefault();
  const id = document.getElementById("prodId").value;
  let imageUrl = document.getElementById("prodImageUrl").value.trim() || null;

  if (pendingImageDataUrl) {
    if (apiOnline) {
      try {
        const upRes = await fetch(`${API_BASE}/api/products/upload-image`, {
          method: "POST",
          headers: authHeaders({ "Content-Type": "application/json" }),
          body: JSON.stringify({ filename: pendingImageFilename, data_url: pendingImageDataUrl }),
        });
        if (upRes.status === 401 || upRes.status === 403) {
          toast("رفع الصور متاح للمدير (Admin) فقط — يرجى تسجيل الدخول");
          return;
        }
        if (upRes.ok) {
          const upData = await upRes.json();
          imageUrl = upData.image_url;
        } else {
          imageUrl = pendingImageDataUrl;
        }
      } catch {
        imageUrl = pendingImageDataUrl;
      }
    } else {
      imageUrl = pendingImageDataUrl;
    }
  }

  const data = {
    name: document.getElementById("prodName").value.trim(),
    category_id: Number(document.getElementById("prodCategory").value),
    image_emoji: document.getElementById("prodEmoji").value.trim() || "🎁",
    image_url: imageUrl,
    price: Number(document.getElementById("prodPrice").value),
    stock_qty: Number(document.getElementById("prodStock").value),
    description: document.getElementById("prodDesc").value.trim(),
    accent: ["pink", "blue", "dark"][Math.floor(Math.random() * 3)],
  };

  if (id) {
    if (apiOnline) {
      try {
        const res = await fetch(`${API_BASE}/api/products/${id}`, {
          method: "PATCH",
          headers: authHeaders({ "Content-Type": "application/json" }),
          body: JSON.stringify(data),
        });
        if (res.status === 401 || res.status === 403) {
          toast("التعديل متاح للمدير (Admin) فقط — يرجى تسجيل الدخول");
          return;
        }
      } catch {}
    }
    const idx = state.products.findIndex((p) => Number(p.id) === Number(id));
    if (idx !== -1) state.products[idx] = { ...state.products[idx], ...data };
    toast("تم تحديث المنتج بنجاح");
  } else {
    let created = null;
    if (apiOnline) {
      try {
        const res = await fetch(`${API_BASE}/api/products`, {
          method: "POST",
          headers: authHeaders({ "Content-Type": "application/json" }),
          body: JSON.stringify(data),
        });
        if (res.status === 401 || res.status === 403) {
          toast("الإضافة متاحة للمدير (Admin) فقط — يرجى تسجيل الدخول");
          return;
        }
        if (res.ok) created = await res.json();
      } catch {}
    }
    state.products.unshift(created || { id: Date.now(), ...data });
    toast("تمت إضافة المنتج الجديد");
  }

  saveState();
  renderAll();
  document.getElementById("productFormModal").classList.add("hidden");
}

function renderAll() {
  renderCategories();
  renderProducts();
  renderCart();
  renderRecentOrders();
  renderAdmin();
}

/* Events */
document.addEventListener("DOMContentLoaded", () => {
  updateAuthUI();
  renderAll();
  tryConnectBackend();

  document.getElementById("authBtn").addEventListener("click", () => {
    if (authState.user) {
      authState = { token: null, user: null };
      saveAuth();
      currentRole = "customer";
      document.getElementById("roleSelect").value = "customer";
      updateAuthUI();
      renderAdmin();
      toast("تم تسجيل الخروج بنجاح");
    } else {
      document.getElementById("authModal").classList.remove("hidden");
    }
  });

  document.getElementById("authTabLogin").addEventListener("click", () => {
    document.getElementById("authTabLogin").classList.add("active");
    document.getElementById("authTabRegister").classList.remove("active");
    document.getElementById("loginForm").classList.remove("hidden");
    document.getElementById("registerForm").classList.add("hidden");
    document.getElementById("authModalTitle").textContent = "تسجيل الدخول 🔐";
  });

  document.getElementById("authTabRegister").addEventListener("click", () => {
    document.getElementById("authTabRegister").classList.add("active");
    document.getElementById("authTabLogin").classList.remove("active");
    document.getElementById("registerForm").classList.remove("hidden");
    document.getElementById("loginForm").classList.add("hidden");
    document.getElementById("authModalTitle").textContent = "إنشاء حساب عميل جديد ✨";
  });

  document.getElementById("loginForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const email = document.getElementById("loginEmail").value.trim().toLowerCase();
    const password = document.getElementById("loginPassword").value;
    if (apiOnline) {
      try {
        const res = await fetch(`${API_BASE}/api/auth/login`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, password }),
        });
        const data = await res.json();
        if (!res.ok) {
          toast(data.detail || "بيانات الدخول غير صحيحة");
          return;
        }
        authState = { token: data.access_token, user: data.user };
        saveAuth();
        updateAuthUI();
        document.getElementById("authModal").classList.add("hidden");
        await tryConnectBackend();
        toast(`أهلاً بك يا ${data.user.full_name} 👋`);
        return;
      } catch {}
    }
    // Offline demo fallback
    if (email === "admin@holagifts.com" && password === "admin123") {
      authState = { token: "demo", user: { full_name: "مدير متجر هولا", email, role: "admin" } };
    } else if (email === "staff@holagifts.com" && password === "staff123") {
      authState = { token: "demo", user: { full_name: "موظف الطلبات", email, role: "staff" } };
    } else {
      authState = { token: "demo", user: { full_name: email.split("@")[0], email, role: "customer" } };
    }
    saveAuth();
    updateAuthUI();
    renderAdmin();
    document.getElementById("authModal").classList.add("hidden");
    toast(`تم الدخول في وضع العرض المحلي بصلاحية ${authState.user.role}`);
  });

  document.getElementById("registerForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const payload = {
      full_name: document.getElementById("regName").value.trim(),
      email: document.getElementById("regEmail").value.trim().toLowerCase(),
      phone: document.getElementById("regPhone").value.trim(),
      password: document.getElementById("regPassword").value,
    };
    if (apiOnline) {
      try {
        const res = await fetch(`${API_BASE}/api/auth/register`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const data = await res.json();
        if (!res.ok) {
          toast(data.detail || "تعذر إنشاء الحساب");
          return;
        }
        authState = { token: data.access_token, user: data.user };
        saveAuth();
        updateAuthUI();
        document.getElementById("authModal").classList.add("hidden");
        toast(`تم إنشاء حسابك بنجاح يا ${data.user.full_name} 🎉`);
        return;
      } catch {}
    }
    authState = { token: "demo", user: { full_name: payload.full_name, email: payload.email, role: "customer" } };
    saveAuth();
    updateAuthUI();
    document.getElementById("authModal").classList.add("hidden");
    toast("تم إنشاء حساب تجريبي (وضع العرض المحلي)");
  });

  document.querySelectorAll("[data-view]").forEach((el) => {
    el.addEventListener("click", (e) => {
      e.preventDefault();
      switchView(el.dataset.view);
    });
  });

  document.getElementById("searchInput").addEventListener("input", (e) => {
    searchQuery = e.target.value;
    renderProducts();
  });

  document.getElementById("roleSelect").addEventListener("change", (e) => {
    currentRole = e.target.value;
    renderAdmin();
    toast(`تم التبديل إلى صلاحية: ${currentRole}`);
  });

  document.getElementById("cartToggleBtn").addEventListener("click", openCart);
  document.getElementById("closeCartBtn").addEventListener("click", closeCart);
  document.getElementById("cartOverlay").addEventListener("click", closeCart);

  document.getElementById("goCheckoutBtn").addEventListener("click", () => {
    closeCart();
    updateCheckoutSummary();
    document.getElementById("checkoutModal").classList.remove("hidden");
  });

  document.querySelectorAll('input[name="fulfillment"]').forEach((r) => {
    r.addEventListener("change", updateCheckoutSummary);
  });

  document.getElementById("checkoutForm").addEventListener("submit", handleCheckoutSubmit);

  document.getElementById("trackForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const num = document.getElementById("trackInput").value.trim().toUpperCase();
    const order = state.orders.find((o) => o.order_number.toUpperCase() === num);
    if (!order) {
      document.getElementById("trackResult").innerHTML = `<p style="color:#b91c1c;margin-top:16px;">لم يتم العثور على طلب بهذا الرقم.</p>`;
      return;
    }
    renderOrderTrackResult(order);
  });

  document.querySelectorAll(".tab-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".tab-btn").forEach((b) => b.classList.remove("active"));
      document.querySelectorAll(".tab-panel").forEach((p) => p.classList.remove("active"));
      btn.classList.add("active");
      document.getElementById(`tab-${btn.dataset.tab}`).classList.add("active");
    });
  });

  document.getElementById("openAddProductBtn").addEventListener("click", () => {
    populateCategorySelect();
    pendingImageDataUrl = null;
    pendingImageFilename = "";
    document.getElementById("productFormTitle").textContent = "إضافة منتج جديد";
    document.getElementById("productForm").reset();
    document.getElementById("prodId").value = "";
    showImagePreview("");
    document.getElementById("productFormModal").classList.remove("hidden");
  });

  document.getElementById("prodImageFile").addEventListener("change", (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      toast("حجم الصورة كبير جداً (الحد الأقصى 5 ميجابايت)");
      e.target.value = "";
      return;
    }
    pendingImageFilename = file.name;
    const reader = new FileReader();
    reader.onload = () => {
      pendingImageDataUrl = reader.result;
      showImagePreview(pendingImageDataUrl);
    };
    reader.readAsDataURL(file);
  });

  document.getElementById("prodImageUrl").addEventListener("input", (e) => {
    if (!pendingImageDataUrl) showImagePreview(e.target.value.trim());
  });

  document.getElementById("clearProdImageBtn").addEventListener("click", () => {
    pendingImageDataUrl = null;
    pendingImageFilename = "";
    document.getElementById("prodImageFile").value = "";
    document.getElementById("prodImageUrl").value = "";
    showImagePreview("");
  });

  document.getElementById("productForm").addEventListener("submit", handleProductFormSubmit);

  document.querySelectorAll("[data-close]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.getElementById(btn.dataset.close).classList.add("hidden");
    });
  });

  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  }
});
