const APP_CONFIG = window.HADIYATI_CONFIG || {};
const API_BASE = APP_CONFIG.API_BASE || "http://127.0.0.1:8000";
const WHATSAPP_NUMBER = APP_CONFIG.WHATSAPP_NUMBER || "249965317736"; // عدّلها في config.js
const DELIVERY_FEE = 1500;
const WRAP_FEE = 1000;
const STORAGE_KEY = "hola_gifts_state_v1";
const AUTH_KEY = "hola_gifts_auth_v1";

const DEFAULT_STORES = [
  {
    id: 1,
    name: "Hola Gifts – هولا للهدايا",
    category: "هدايا ومنوعات",
    city: "الخرطوم",
    logo_emoji: "🎁",
    status: "approved",
  },
];

const DEFAULT_DELIVERY_ZONES = [
  { id: 1, name: "الخرطوم - وسط", fee: 1500, is_active: true },
  { id: 2, name: "الرياض / المنشية", fee: 2000, is_active: true },
  { id: 3, name: "الصحافة / المعمورة", fee: 2500, is_active: true },
  { id: 4, name: "بحري", fee: 3000, is_active: true },
  { id: 5, name: "أم درمان", fee: 3500, is_active: true },
  { id: 6, name: "جبل أولياء", fee: 0, is_active: false },
];

const DEFAULT_GIFT_WRAPS = [
  { id: 1, name: "بدون تغليف", fee: 0 },
  { id: 2, name: "تغليف سلوفان شفاف وشريطة", fee: 500 },
  { id: 3, name: "تغليف وردي فاخر", fee: 1000 },
  { id: 4, name: "تغليف أزرق ملكي", fee: 1000 },
  { id: 5, name: "تغليف كرافت كلاسيكي", fee: 1200 },
  { id: 6, name: "تغليف ذهبي فاخر", fee: 1500 },
  { id: 7, name: "بوكس مخملي مع شريطة ساتان", fee: 2500 },
];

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
let pendingGallery = []; // array of { url, dataUrl, filename }
let selectedStoreId = "all";
let knownOrderNumbers = new Set();
let knownPendingStoreIds = new Set();
let unreadNewOrders = 0;
let orderPollTimer = null;

function playNewOrderChime() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(880, ctx.currentTime);
    osc.frequency.setValueAtTime(1174, ctx.currentTime + 0.12);
    gain.gain.setValueAtTime(0.12, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.45);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.45);
  } catch {}
}

function updateAdminNotifBadge() {
  const navBtn = document.getElementById("adminNavBtn");
  if (!navBtn) return;
  navBtn.innerHTML =
    unreadNewOrders > 0
      ? `لوحة التحكم <span class="notif-badge">${unreadNewOrders}</span>`
      : "لوحة التحكم";
}

function notifyNewOrder(order) {
  unreadNewOrders += 1;
  updateAdminNotifBadge();
  playNewOrderChime();
  toast(`🔔 طلب جديد: ${order.order_number} من ${order.customer_name} (${fmt(order.total_amount)})`);
  if ("Notification" in window && Notification.permission === "granted") {
    try {
      new Notification("طلب جديد في Hola Gifts 🎁", {
        body: `رقم الطلب: ${order.order_number}\nالعميل: ${order.customer_name}\nالإجمالي: ${fmt(order.total_amount)}`,
      });
    } catch {}
  }
}

async function pollNewOrders() {
  if (!apiOnline || !authState.token || !["admin", "staff", "super_admin"].includes(currentRole)) return;
  try {
    const res = await fetch(`${API_BASE}/api/orders`, { headers: authHeaders() });
    if (res.ok) {
      const latest = await res.json();
      if (Array.isArray(latest)) {
        const brandNew = latest.filter((o) => !knownOrderNumbers.has(o.order_number));
        if (knownOrderNumbers.size > 0 && brandNew.length > 0) {
          brandNew.forEach((o) => notifyNewOrder(o));
        }
        latest.forEach((o) => knownOrderNumbers.add(o.order_number));
        state.orders = latest;
      }
    }
    if (currentRole === "super_admin") {
      const ovRes = await fetch(`${API_BASE}/api/admin/stores/overview`, { headers: authHeaders() });
      if (ovRes.ok) {
        const latestOv = await ovRes.json();
        const latestStores = latestOv.stores || [];
        const newPending = latestStores.filter(
          (s) => s.status === "pending" && !knownPendingStoreIds.has(s.id)
        );
        if (knownPendingStoreIds.size > 0 && newPending.length > 0) {
          playNewOrderChime();
          toast(`🏪 طلب إضافة متجر جديد: "${newPending[0].name}" بانتظار موافقتك!`);
          if ("Notification" in window && Notification.permission === "granted") {
            try {
              new Notification("طلب متجر جديد في هَديّتي 🏪", {
                body: `المتجر: ${newPending[0].name}\nصاحب المتجر: ${newPending[0].owner_name || "-"}`,
              });
            } catch {}
          }
        }
        latestStores.forEach((s) => {
          if (s.status === "pending") knownPendingStoreIds.add(s.id);
        });
        saOverview = latestOv;
        state.stores = latestStores;
        renderSuperAdmin();
      }
    }
    saveState();
    renderAdmin();
    renderRecentOrders();
  } catch {}
}

function buildStoreOwnerWhatsAppUrl(store) {
  let phone = String(store.whatsapp_number || "").replace(/\D/g, "");
  if (phone.startsWith("0")) phone = "249" + phone.slice(1);
  let msg = "";
  if (store.status === "approved") {
    msg = `مبروك! 🎉\nتمت الموافقة وتفعيل متجرك "${store.name}" في منصة هَديّتي – Hadiyati Market.\nيمكنك الآن تسجيل الدخول ببريدك الإلكتروني وإضافة منتجاتك واستقبال الطلبات مباشرة!`;
  } else if (store.status === "rejected") {
    msg = `مرحباً، بخصوص طلب إضافة متجرك "${store.name}" في منصة هَديّتي: لم تتم الموافقة على الطلب حالياً. يمكنك التواصل معنا لمزيد من التفاصيل.`;
  } else {
    msg = `مرحباً، تم استلام طلب إضافة متجرك "${store.name}" في منصة هَديّتي وهو قيد المراجعة الآن.`;
  }
  return phone ? `https://wa.me/${phone}?text=${encodeURIComponent(msg)}` : "#";
}

function startOrderPolling() {
  if (orderPollTimer) clearInterval(orderPollTimer);
  state.orders.forEach((o) => knownOrderNumbers.add(o.order_number));
  (state.stores || []).forEach((s) => {
    if (s.status === "pending") knownPendingStoreIds.add(s.id);
  });
  if (["admin", "staff", "super_admin"].includes(currentRole)) {
    if ("Notification" in window && Notification.permission === "default") {
      Notification.requestPermission().catch(() => {});
    }
    orderPollTimer = setInterval(pollNewOrders, 10000);
  }
}

function buildCustomerWhatsAppUrl(order) {
  let phone = String(order.customer_phone || "").replace(/\D/g, "");
  if (phone.startsWith("0")) phone = "249" + phone.slice(1);
  const statusText = STATUS_LABELS[order.status] || order.status;
  const msg = `مرحباً ${order.customer_name} 🎁\nبخصوص طلبك من Hola Gifts رقم: ${order.order_number}\nحالة الطلب الحالية: ${statusText}\nالإجمالي: ${fmt(order.total_amount)}`;
  return `https://wa.me/${phone}?text=${encodeURIComponent(msg)}`;
}

function parseGallery(p) {
  let list = [];
  try {
    if (p.gallery_json) {
      const parsed = JSON.parse(p.gallery_json);
      if (Array.isArray(parsed)) list = parsed.filter(Boolean);
    }
  } catch {}
  const cover = p.image_url || PRODUCT_IMAGES[p.name];
  if (cover && !list.includes(cover)) list.unshift(cover);
  return list;
}

function getWrapFeeByName(name) {
  if (!name || name === "بدون تغليف") return 0;
  const found = state.giftWraps.find((w) => w.name === name);
  return found ? Number(found.fee) : WRAP_FEE;
}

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
  const adminNavBtn = document.getElementById("adminNavBtn");
  const storeNavBtn = document.getElementById("storeNavBtn");
  const trackNavBtn = document.getElementById("trackNavBtn");
  const openStoreReqBtn = document.getElementById("openStoreRequestBtn");
  const cartToggleBtn = document.getElementById("cartToggleBtn");

  if (authState.user) {
    btn.textContent = `خروج (${authState.user.full_name})`;
    currentRole = authState.user.role;
    roleSelect.value = currentRole;
  } else {
    btn.textContent = "تسجيل الدخول";
    currentRole = "customer";
    roleSelect.value = "customer";
  }

  const isSuper = currentRole === "super_admin";
  const canSeeAdmin = ["admin", "staff", "super_admin"].includes(currentRole);

  // Super Admin sees a pure Platform Management interface (no shopping/cart/add-store clutter)
  if (storeNavBtn) storeNavBtn.classList.toggle("hidden", isSuper);
  if (trackNavBtn) trackNavBtn.classList.toggle("hidden", isSuper);
  if (openStoreReqBtn) openStoreReqBtn.classList.toggle("hidden", isSuper);
  if (cartToggleBtn) cartToggleBtn.classList.toggle("hidden", isSuper);

  if (adminNavBtn) {
    adminNavBtn.classList.toggle("hidden", !canSeeAdmin);
    if (isSuper) adminNavBtn.textContent = "⚙️ لوحة إدارة المنصة";
  }

  const storesTabBtn = document.getElementById("storesApprovalTabBtn");
  if (storesTabBtn) storesTabBtn.classList.toggle("hidden", !isSuper);
  const staffTabBtn = document.getElementById("staffTabBtn");
  if (staffTabBtn) staffTabBtn.classList.toggle("hidden", !["admin", "super_admin"].includes(currentRole));
  if (!canSeeAdmin) {
    const adminView = document.getElementById("view-admin");
    if (adminView && adminView.classList.contains("active")) {
      switchView("store");
    }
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
        stores: parsed.stores || DEFAULT_STORES,
        categories: parsed.categories || DEFAULT_CATEGORIES,
        products: parsed.products || DEFAULT_PRODUCTS,
        orders: parsed.orders || DEFAULT_ORDERS,
        deliveryZones: parsed.deliveryZones || DEFAULT_DELIVERY_ZONES,
        giftWraps: parsed.giftWraps || DEFAULT_GIFT_WRAPS,
        cart: parsed.cart || [],
      };
    }
  } catch {}
  return {
    stores: DEFAULT_STORES,
    categories: DEFAULT_CATEGORIES,
    products: DEFAULT_PRODUCTS,
    orders: DEFAULT_ORDERS,
    deliveryZones: DEFAULT_DELIVERY_ZONES,
    giftWraps: DEFAULT_GIFT_WRAPS,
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
    const [stores, cats, prods, zones, wraps] = await Promise.all([
      fetch(`${API_BASE}/api/stores`).then((r) => r.json()),
      fetch(`${API_BASE}/api/categories`).then((r) => r.json()),
      fetch(`${API_BASE}/api/products`).then((r) => r.json()),
      fetch(`${API_BASE}/api/delivery-zones`).then((r) => r.json()),
      fetch(`${API_BASE}/api/gift-wraps`).then((r) => r.json()),
    ]);
    // Sync strictly with live MySQL data (clear any stale offline demo rows)
    if (Array.isArray(stores)) state.stores = stores;
    if (Array.isArray(cats)) state.categories = cats;
    if (Array.isArray(prods)) state.products = prods;
    if (Array.isArray(zones)) state.deliveryZones = zones;
    if (Array.isArray(wraps)) state.giftWraps = wraps;
    state.orders = [];

    if (authState.token && currentRole === "super_admin") {
      const allStoresRes = await fetch(`${API_BASE}/api/admin/stores`, { headers: authHeaders() });
      if (allStoresRes.ok) state.stores = await allStoresRes.json();
    }

    if (authState.token && ["admin", "staff", "super_admin"].includes(currentRole)) {
      const ordsRes = await fetch(`${API_BASE}/api/orders`, { headers: authHeaders() });
      if (ordsRes.ok) {
        state.orders = await ordsRes.json();
        state.orders.forEach((o) => knownOrderNumbers.add(o.order_number));
      }
      startOrderPolling();
    }
    saveState();
    renderAll();
  } catch {
    apiOnline = false;
  }
}

let saOverview = null;
let saFilter = "all";

async function loadSuperAdminOverview() {
  if (apiOnline && authState.token && currentRole === "super_admin") {
    try {
      const res = await fetch(`${API_BASE}/api/admin/stores/overview`, { headers: authHeaders() });
      if (res.ok) {
        saOverview = await res.json();
        state.stores = saOverview.stores;
      }
    } catch {}
  }
  renderSuperAdmin();
}

function getComputedSaOverview() {
  if (saOverview && Array.isArray(saOverview.stores)) return saOverview;
  const stores = (state.stores || []).map((s) => {
    const prods = state.products.filter((p) => Number(p.store_id || 1) === Number(s.id));
    const ords = state.orders.filter((o) => Number(o.store_id || 1) === Number(s.id));
    const completed = ords.filter((o) => ["delivered", "picked_up"].includes(o.status)).length;
    const rev = ords.filter((o) => o.status !== "cancelled").reduce((sum, o) => sum + Number(o.total_amount || 0), 0);
    return {
      ...s,
      owner_name: s.owner_name || "صاحب المتجر",
      owner_email: s.owner_email || "-",
      products_count: s.products_count ?? prods.length,
      orders_count: s.orders_count ?? ords.length,
      completed_orders_count: s.completed_orders_count ?? completed,
      revenue: s.revenue ?? rev,
    };
  });
  return {
    summary: {
      total_stores: stores.length,
      approved_stores: stores.filter((s) => s.status === "approved").length,
      pending_stores: stores.filter((s) => s.status === "pending").length,
      rejected_stores: stores.filter((s) => s.status === "rejected").length,
      total_products: stores.reduce((a, s) => a + s.products_count, 0),
      total_orders: stores.reduce((a, s) => a + s.orders_count, 0),
      total_completed_orders: stores.reduce((a, s) => a + s.completed_orders_count, 0),
      total_revenue: stores.reduce((a, s) => a + Number(s.revenue || 0), 0),
    },
    stores,
  };
}

function renderSuperAdmin() {
  const kpiEl = document.getElementById("saKpiGrid");
  const tbody = document.getElementById("saStoresTableBody");
  if (!kpiEl || !tbody) return;

  const data = getComputedSaOverview();
  const sum = data.summary;
  kpiEl.innerHTML = `
    <div class="kpi-card"><span>🏪 إجمالي المتاجر</span><strong>${sum.total_stores}</strong></div>
    <div class="kpi-card blue"><span>✅ متاجر معتمدة ونشطة</span><strong>${sum.approved_stores}</strong></div>
    <div class="kpi-card pink"><span>⏳ طلبات بانتظار الموافقة</span><strong>${sum.pending_stores}</strong></div>
    <div class="kpi-card"><span>🎁 إجمالي المنتجات بالمنصة</span><strong>${sum.total_products}</strong></div>
    <div class="kpi-card pink"><span>💰 مبيعات المنصة (${sum.total_orders} طلب)</span><strong>${fmt(sum.total_revenue)}</strong></div>
  `;

  const statusMap = {
    pending: { label: "بانتظار الموافقة", cls: "soon" },
    approved: { label: "معتمد ونشط", cls: "active" },
    rejected: { label: "مرفوض", cls: "soon" },
  };
  const filtered = data.stores.filter((s) => saFilter === "all" || s.status === saFilter);
  tbody.innerHTML = filtered.length
    ? filtered
        .map((s) => {
          const st = statusMap[s.status] || { label: s.status, cls: "soon" };
          return `
            <tr>
              <td><div style="display:flex;align-items:center;gap:8px;"><span class="store-icon" style="width:38px;height:38px;font-size:20px;">${storeLogoHtml(s)}</span><div><strong>${s.name}</strong><br/><small style="color:var(--muted);">${s.owner_name || ""}</small></div></div></td>
              <td>${s.city || "-"}<br/><small style="color:var(--muted);">${s.category || ""}</small></td>
              <td><strong>${s.products_count}</strong></td>
              <td><strong>${s.orders_count}</strong> <small style="color:var(--muted);">(${s.completed_orders_count} مكتمل)</small></td>
              <td><strong style="color:var(--pink);">${fmt(s.revenue)}</strong></td>
              <td><span class="zone-pill ${st.cls}">${st.label}</span></td>
              <td>
                <div style="display:flex;gap:6px;flex-wrap:wrap;">
                  <button class="btn btn-sm btn-outline" onclick="openSaStoreDetail(${s.id})">👁 التفاصيل</button>
                  ${s.status === "pending" ? `<button class="btn btn-sm btn-primary" onclick="saUpdateStoreStatus(${s.id}, 'approved')">✓ موافقة</button>` : ""}
                  ${s.whatsapp_number ? `<a class="btn btn-sm btn-whatsapp" href="${buildStoreOwnerWhatsAppUrl(s)}" target="_blank" rel="noopener">واتساب</a>` : ""}
                </div>
              </td>
            </tr>
          `;
        })
        .join("")
    : `<tr><td colspan="7" style="text-align:center;color:var(--muted);padding:24px;">لا توجد متاجر في هذا التصنيف حالياً.</td></tr>`;
}

window.openSaStoreDetail = function (storeId) {
  const data = getComputedSaOverview();
  const s = data.stores.find((x) => Number(x.id) === Number(storeId));
  if (!s) return;
  const statusMap = {
    pending: { label: "بانتظار الموافقة", cls: "soon" },
    approved: { label: "معتمد ونشط", cls: "active" },
    rejected: { label: "مرفوض", cls: "soon" },
  };
  const st = statusMap[s.status] || { label: s.status, cls: "soon" };
  const content = document.getElementById("saStoreDetailContent");
  content.innerHTML = `
    <div style="display:flex;align-items:center;gap:14px;flex-wrap:wrap;margin-bottom:12px;">
      <div class="store-hero-logo" style="width:68px;height:68px;font-size:34px;background:var(--pink-soft);color:var(--dark);border-color:var(--border);">${storeLogoHtml(s)}</div>
      <div>
        <h2 style="margin:0 0 4px;">${s.name}</h2>
        <span class="zone-pill ${st.cls}">${st.label}</span>
        <span style="font-size:13px;color:var(--muted);margin-right:8px;">📍 ${s.city || "-"} · ${s.category || ""}</span>
      </div>
    </div>
    <p style="color:var(--muted);font-size:14px;">${s.description || "لا يوجد وصف مضاف للمتجر."}</p>
    <div class="sa-stats-grid">
      <div class="sa-stat-box"><span>عدد المنتجات</span><strong>${s.products_count}</strong></div>
      <div class="sa-stat-box"><span>إجمالي الطلبات</span><strong>${s.orders_count}</strong></div>
      <div class="sa-stat-box"><span>الطلبات المباعة/المكتملة</span><strong>${s.completed_orders_count}</strong></div>
      <div class="sa-stat-box"><span>إجمالي المبيعات</span><strong>${fmt(s.revenue)}</strong></div>
    </div>
    <div style="background:var(--blue-soft);border-radius:12px;padding:12px 14px;font-size:13px;margin-bottom:16px;">
      <strong>بيانات صاحب المتجر:</strong>
      <div>الاسم: ${s.owner_name || "-"}</div>
      <div>البريد الإلكتروني: ${s.owner_email || "-"}</div>
      <div>رقم الواتساب: ${s.whatsapp_number || "-"}</div>
    </div>
    <div style="display:flex;gap:8px;flex-wrap:wrap;">
      ${s.status !== "approved" ? `<button class="btn btn-primary" onclick="saUpdateStoreStatus(${s.id}, 'approved');document.getElementById('saStoreDetailModal').classList.add('hidden');">✓ موافقة وتفعيل المتجر</button>` : ""}
      ${s.status !== "rejected" ? `<button class="btn btn-outline" onclick="saUpdateStoreStatus(${s.id}, 'rejected');document.getElementById('saStoreDetailModal').classList.add('hidden');">✕ رفض المتجر</button>` : ""}
      ${s.whatsapp_number ? `<a class="btn btn-whatsapp" href="${buildStoreOwnerWhatsAppUrl(s)}" target="_blank" rel="noopener">📲 إبلاغ صاحب المتجر واتساب</a>` : ""}
      <button class="btn btn-danger" onclick="saDeleteStore(${s.id})">حذف المتجر</button>
    </div>
  `;
  document.getElementById("saStoreDetailModal").classList.remove("hidden");
};

window.saUpdateStoreStatus = async function (storeId, status) {
  await window.updateStoreStatus(storeId, status);
  saOverview = null;
  await loadSuperAdminOverview();
};

window.saDeleteStore = async function (storeId) {
  await window.deleteStore(storeId);
  document.getElementById("saStoreDetailModal").classList.add("hidden");
  saOverview = null;
  await loadSuperAdminOverview();
};

/* Navigation */
function switchView(viewName) {
  if (currentRole === "super_admin" && (viewName === "admin" || viewName === "store")) {
    viewName = "superadmin";
  }
  if (viewName === "superadmin" && currentRole !== "super_admin") {
    toast("هذه اللوحة مخصصة لمدير النظام (Super Admin) فقط");
    return;
  }
  if (viewName === "admin" && !["admin", "staff"].includes(currentRole)) {
    toast("لوحة التحكم مخصصة لأصحاب المتاجر والموظفين فقط — يرجى تسجيل الدخول");
    document.getElementById("authModal").classList.remove("hidden");
    return;
  }
  document.querySelectorAll(".view").forEach((v) => v.classList.remove("active"));
  document.querySelectorAll(".nav-btn").forEach((b) => b.classList.toggle("active", b.dataset.view === viewName));
  const target = document.getElementById(`view-${viewName}`);
  if (target) target.classList.add("active");
  window.scrollTo({ top: 0, behavior: "smooth" });
  if (viewName === "superadmin") {
    unreadNewOrders = 0;
    updateAdminNotifBadge();
    loadSuperAdminOverview();
  }
  if (viewName === "admin") {
    unreadNewOrders = 0;
    updateAdminNotifBadge();
    renderAdmin();
  }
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

let pendingReqLogo = null; // { dataUrl, filename }
let pendingEditLogo = null; // { dataUrl, filename }
let pendingEditLogoRemoved = false;

function storeLogoHtml(store, imgClass = "") {
  const url = resolveImageUrl(store?.logo_url);
  if (url) {
    return `<img src="${url}" alt="${store?.name || "متجر"}" class="${imgClass}" />`;
  }
  return `${store?.logo_emoji || "🏪"}`;
}

function renderStoresStrip() {
  const wrap = document.getElementById("storesStrip");
  if (!wrap) return;
  const approved = (state.stores || []).filter((s) => s.status === "approved");
  const allCard = `
    <div class="store-card ${selectedStoreId === "all" ? "active" : ""}" onclick="selectStore('all')">
      <span class="store-icon">✨</span>
      <div><strong>كل المتاجر</strong><span>${approved.length} متجر معتمد</span></div>
    </div>`;
  const cards = approved
    .map(
      (s) => `
      <div class="store-card ${String(selectedStoreId) === String(s.id) ? "active" : ""}" onclick="selectStore(${s.id})">
        <span class="store-icon">${storeLogoHtml(s)}</span>
        <div><strong>${s.name}</strong><span>${s.city || ""} · ${s.category || "هدايا"}</span></div>
      </div>`
    )
    .join("");
  wrap.innerHTML = allCard + cards;
}

let storeDetailQuery = "";

window.selectStore = function (id) {
  selectedStoreId = id;
  if (id === "all") {
    renderStoresStrip();
    renderProducts();
    switchView("store");
    return;
  }
  storeDetailQuery = "";
  const searchEl = document.getElementById("storeDetailSearch");
  if (searchEl) searchEl.value = "";
  renderStoreDetailPage(id);
  switchView("store-detail");
};

function renderProductCardHtml(p) {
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
        <span class="product-store-tag">${storeNameById(p.store_id)}</span>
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
}

function renderStoreDetailPage(storeId) {
  const store = (state.stores || []).find((s) => Number(s.id) === Number(storeId));
  if (!store) {
    switchView("store");
    return;
  }
  const storeProds = state.products.filter((p) => Number(p.store_id || 1) === Number(store.id));
  const q = storeDetailQuery.trim().toLowerCase();
  const visibleProds = storeProds.filter(
    (p) => !q || p.name.toLowerCase().includes(q) || (p.description || "").toLowerCase().includes(q)
  );

  let phone = String(store.whatsapp_number || "").replace(/\D/g, "");
  if (phone.startsWith("0")) phone = "249" + phone.slice(1);
  const waHref = phone ? `https://wa.me/${phone}?text=${encodeURIComponent(`مرحباً متجر ${store.name} عبر منصة هَديّتي 🎁`)}` : "#";

  const hero = document.getElementById("storeDetailHero");
  if (hero) {
    hero.innerHTML = `
      <div class="container">
        <button type="button" class="btn btn-sm btn-outline" style="margin-bottom:18px;background:rgba(255,255,255,0.12);color:#fff;border-color:rgba(255,255,255,0.3);" onclick="switchView('store')">
          → العودة لكل المتاجر
        </button>
        <div class="store-hero-inner">
          <div class="store-hero-main">
            <div class="store-hero-logo" style="overflow:hidden;">${storeLogoHtml(store)}</div>
            <div>
              <h1>${store.name}</h1>
              <p>${store.description || "متجر معتمد داخل منصة هَديّتي للطلبات والتغليف الخاص."}</p>
              <div class="store-hero-meta">
                <span>📍 ${store.city || "السودان"}</span>
                <span>•</span>
                <span>🏷️ ${store.category || "هدايا ومنوعات"}</span>
                <span>•</span>
                <span>🎁 ${storeProds.length} منتج</span>
              </div>
            </div>
          </div>
          ${phone ? `<a href="${waHref}" target="_blank" rel="noopener" class="btn btn-whatsapp">📲 تواصل مع المتجر واتساب</a>` : ""}
        </div>
      </div>
    `;
  }

  const countEl = document.getElementById("storeDetailCount");
  if (countEl) countEl.textContent = `عرض ${visibleProds.length} من أصل ${storeProds.length} منتج`;

  const zonesEl = document.getElementById("storeDetailZones");
  if (zonesEl) {
    const activeZ = state.deliveryZones.filter((z) => z.is_active !== false);
    const soonZ = state.deliveryZones.filter((z) => z.is_active === false);
    zonesEl.innerHTML =
      activeZ.map((z) => `<span class="zone-pill active">✅ ${z.name} (${fmt(z.fee)})</span>`).join("") +
      soonZ.map((z) => `<span class="zone-pill soon">⏳ قريباً: ${z.name}</span>`).join("");
  }

  const grid = document.getElementById("storeDetailGrid");
  if (grid) {
    grid.innerHTML = visibleProds.length
      ? visibleProds.map(renderProductCardHtml).join("")
      : `<div class="kpi-card" style="grid-column:1/-1;text-align:center;">لا توجد منتجات في هذا المتجر مطابقة لبحثك حالياً.</div>`;
  }
}

function storeNameById(id) {
  const s = (state.stores || []).find((x) => Number(x.id) === Number(id || 1));
  return s ? `${s.logo_emoji || "🏪"} ${s.name}` : "🎁 Hola Gifts";
}

function renderProducts() {
  const grid = document.getElementById("productGrid");
  const q = searchQuery.trim().toLowerCase();
  const filtered = state.products.filter((p) => {
    const matchStore = selectedStoreId === "all" || String(p.store_id || 1) === String(selectedStoreId);
    const matchCat = selectedCategory === "all" || String(p.category_id) === String(selectedCategory);
    const matchSearch = !q || p.name.toLowerCase().includes(q) || (p.description || "").toLowerCase().includes(q);
    return matchStore && matchCat && matchSearch;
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
            <span class="product-store-tag">${storeNameById(p.store_id)}</span>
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
  const gallery = parseGallery(p);
  const content = document.getElementById("productModalContent");
  const mainMedia = gallery.length
    ? `<img id="modalMainImg" src="${resolveImageUrl(gallery[0])}" alt="${p.name}" />`
    : `<span>${p.image_emoji || "🎁"}</span>`;
  const thumbsHtml =
    gallery.length > 1
      ? `<div class="gallery-strip">${gallery
          .map(
            (url, i) => `
          <div class="gallery-thumb ${i === 0 ? "active" : ""}" onclick="switchModalImage('${resolveImageUrl(url)}', this)">
            <img src="${resolveImageUrl(url)}" alt="صورة ${i + 1}" />
          </div>`
          )
          .join("")}</div>`
      : "";
  const wrapsHtml = state.giftWraps
    .map((w) => `<option value="${w.name}">${w.name} (${w.fee > 0 ? `+${fmt(w.fee)}` : "مجاني"})</option>`)
    .join("");

  content.innerHTML = `
    <div class="product-media ${p.accent || "pink"}" style="border-radius:16px;margin-bottom:8px;height:220px;">
      ${mainMedia}
    </div>
    ${thumbsHtml}
    <div style="margin-top:12px;">
      <span class="product-cat">${categoryName(p.category_id)}</span>
      <h2 style="margin:4px 0 8px;">${p.name}</h2>
      <p style="color:var(--muted);margin-top:0;">${p.description || ""}</p>
      <div class="price" style="margin-bottom:16px;">${fmt(p.price)}</div>
    </div>
    <form id="customizeForm" class="form-grid" style="margin-top:0;">
      <div class="field">
        <label for="optQty">الكمية</label>
        <input id="optQty" type="number" min="1" max="${Math.max(1, p.stock_qty)}" value="1" />
      </div>
      <div class="field">
        <label for="optWrap">نوع التغليف</label>
        <select id="optWrap">${wrapsHtml}</select>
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

window.switchModalImage = function (src, el) {
  const main = document.getElementById("modalMainImg");
  if (main) main.src = src;
  document.querySelectorAll("#productModalContent .gallery-thumb").forEach((t) => t.classList.remove("active"));
  if (el) el.classList.add("active");
};

window.quickAdd = function (productId) {
  const p = state.products.find((x) => Number(x.id) === Number(productId));
  if (!p) return;
  addToCart(p, 1, "بدون تغليف", "");
  toast(`تمت إضافة "${p.name}" للسلة`);
};

function addToCart(product, quantity, giftWrap, greetingCard) {
  const productStoreId = Number(product.store_id || 1);
  if (state.cart.length > 0) {
    const cartStoreId = Number(state.cart[0].store_id || 1);
    if (cartStoreId !== productStoreId) {
      const ok = confirm(
        `سلتك الحالية تحتوي على منتجات من متجر "${storeNameById(cartStoreId)}".\nهل تريد استبدال السلة بهذا المنتج من "${storeNameById(productStoreId)}"؟`
      );
      if (!ok) return;
      state.cart = [];
    }
  }
  const existing = state.cart.find(
    (c) => c.product_id === product.id && c.gift_wrap === giftWrap && c.greeting_card === greetingCard
  );
  if (existing) {
    existing.quantity += quantity;
  } else {
    state.cart.push({
      product_id: product.id,
      store_id: productStoreId,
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
    (sum, i) => sum + getWrapFeeByName(i.gift_wrap) * i.quantity,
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
function populateDeliveryZoneSelect() {
  const badgesEl = document.getElementById("zonesStatusPreview");
  if (!badgesEl) return;
  const activeZones = state.deliveryZones.filter((z) => z.is_active !== false);
  const soonZones = state.deliveryZones.filter((z) => z.is_active === false);
  const activeHtml = activeZones
    .map((z) => `<span class="zone-pill active">✅ ${z.name} (${fmt(z.fee)})</span>`)
    .join("");
  const soonHtml = soonZones
    .map((z) => `<span class="zone-pill soon">⏳ قريباً: ${z.name}</span>`)
    .join("");
  badgesEl.innerHTML = activeHtml + soonHtml;
}

function getSelectedZone() {
  const addr = (document.getElementById("custAddress")?.value || "").trim().toLowerCase();
  if (!addr) return null;
  return (
    state.deliveryZones.find(
      (z) => z.is_active !== false && addr.includes((z.name || "").trim().toLowerCase())
    ) || null
  );
}

function updateCheckoutSummary() {
  const fulfillment = document.querySelector('input[name="fulfillment"]:checked').value;
  document.getElementById("addressFieldWrap").classList.toggle("hidden", fulfillment === "pickup");
  document.getElementById("zoneFieldWrap").classList.toggle("hidden", fulfillment === "pickup");
  document.getElementById("custAddress").required = fulfillment === "delivery";

  const { subtotal, wrapFee } = getCartTotals();
  const zone = fulfillment === "delivery" ? getSelectedZone() : null;
  const deliveryFee = fulfillment === "delivery" ? (zone ? Number(zone.fee) : 0) : 0;
  const total = subtotal + wrapFee + deliveryFee;

  document.getElementById("checkoutSummary").innerHTML = `
    <div class="summary-line"><span>قيمة المنتجات</span><strong>${fmt(subtotal)}</strong></div>
    <div class="summary-line"><span>رسوم التغليف</span><strong>${fmt(wrapFee)}</strong></div>
    <div class="summary-line"><span>${
      fulfillment === "pickup"
        ? "استلام من المتجر"
        : zone
          ? `الترحيل (${zone.name})`
          : "الترحيل (يُحدد حسب مكانك عند التواصل)"
    }</span><strong>${fulfillment === "delivery" && !zone ? "يُحدد لاحقاً" : fmt(deliveryFee)}</strong></div>
    <hr style="border:0;border-top:1px solid #cbd5e1;margin:8px 0;" />
    <div class="summary-line" style="font-size:16px;color:var(--pink);"><span>الإجمالي النهائي</span><strong>${fmt(total)}</strong></div>
  `;
}

async function handleCheckoutSubmit(e) {
  e.preventDefault();
  if (!state.cart.length) return;
  const fulfillment = document.querySelector('input[name="fulfillment"]:checked').value;
  const { subtotal, wrapFee } = getCartTotals();
  const zone = fulfillment === "delivery" ? getSelectedZone() : null;
  const deliveryFee = fulfillment === "delivery" ? (zone ? Number(zone.fee) : DELIVERY_FEE) : 0;

  const payload = {
    customer_name: document.getElementById("custName").value.trim(),
    customer_phone: document.getElementById("custPhone").value.trim(),
    fulfillment_type: fulfillment,
    delivery_zone_id: zone ? zone.id : null,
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
  knownOrderNumbers.add(createdOrder.order_number);
  state.cart = [];
  saveState();
  renderAll();
  document.getElementById("checkoutModal").classList.add("hidden");
  document.getElementById("checkoutForm").reset();
  toast(`تم تأكيد طلبك بنجاح! رقم الطلب: ${createdOrder.order_number}`);
  switchView("track");
  document.getElementById("trackInput").value = createdOrder.order_number;
  renderOrderTrackResult(createdOrder);
  // Open WhatsApp prompt reminder subtly
  if (["admin", "staff"].includes(currentRole)) notifyNewOrder(createdOrder);
}

/* Order Tracking */
let staffList = [];

async function loadMyOrders() {
  const sec = document.getElementById("myOrdersSection");
  const listEl = document.getElementById("myOrdersList");
  if (!sec || !listEl) return;
  if (!apiOnline || !authState.token) {
    sec.classList.add("hidden");
    return;
  }
  try {
    const res = await fetch(`${API_BASE}/api/my-orders`, { headers: authHeaders() });
    if (!res.ok) return;
    const rows = await res.json();
    if (!Array.isArray(rows) || rows.length === 0) {
      sec.classList.add("hidden");
      return;
    }
    sec.classList.remove("hidden");
    listEl.innerHTML = rows
      .map(
        (o) => `
        <div class="mini-order" onclick="selectTrackOrder('${o.order_number}')">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <strong>${o.order_number}</strong>
            <span class="status-badge ${o.status}">${STATUS_LABELS[o.status] || o.status}</span>
          </div>
          <div style="font-size:13px;color:var(--muted);margin-top:6px;">
            ${o.fulfillment_type === "delivery" ? "🚚 توصيل" : "🏬 استلام من المتجر"}
          </div>
          <strong style="color:var(--pink);font-size:14px;">${fmt(o.total_amount)}</strong>
        </div>`
      )
      .join("");
  } catch {}
}

async function loadStaffList() {
  if (!apiOnline || !authState.token || !["admin", "super_admin"].includes(currentRole)) return;
  try {
    const res = await fetch(`${API_BASE}/api/staff`, { headers: authHeaders() });
    if (res.ok) {
      staffList = await res.json();
      renderStaffList();
    }
  } catch {}
}

const PERM_LABELS = {
  orders: "📦 الطلبات",
  products: "🎁 المنتجات",
  settings: "🚚 التغليف والتوصيل",
  reports: "📊 التقارير",
};

function getUserPerms() {
  if (["admin", "super_admin"].includes(currentRole)) {
    return ["orders", "products", "settings", "reports"];
  }
  if (currentRole === "staff" && authState.user?.permissions_json) {
    try {
      const parsed = JSON.parse(authState.user.permissions_json);
      if (Array.isArray(parsed)) return parsed;
    } catch {}
  }
  return currentRole === "staff" ? ["orders"] : [];
}

function hasPerm(perm) {
  return getUserPerms().includes(perm);
}

function renderStaffList() {
  const wrap = document.getElementById("adminStaffList");
  if (!wrap) return;
  wrap.innerHTML = staffList.length
    ? staffList
        .map(
          (s) => {
            let perms = ["orders"];
            try {
              const p = JSON.parse(s.permissions_json || '["orders"]');
              if (Array.isArray(p)) perms = p;
            } catch {}
            const badges = perms.map((k) => `<span class="perm-pill">${PERM_LABELS[k] || k}</span>`).join("");
            return `
          <div class="setting-item" style="flex-direction:column;align-items:stretch;">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
              <div><strong>👤 ${s.full_name}</strong><span>${s.email} ${s.phone ? `· ${s.phone}` : ""}</span></div>
              <button class="btn btn-sm btn-danger" onclick="deleteStaff(${s.id})">حذف</button>
            </div>
            <div style="margin-top:6px;">${badges}</div>
          </div>`;
          }
        )
        .join("")
    : `<div style="font-size:13px;color:var(--muted);">لا يوجد موظفون مضافون بعد. أضف أول موظف من النموذج أعلاه.</div>`;
}

window.deleteStaff = async function (id) {
  if (!confirm("هل أنت متأكد من حذف حساب هذا الموظف؟")) return;
  if (apiOnline) {
    try {
      const res = await fetch(`${API_BASE}/api/staff/${id}`, { method: "DELETE", headers: authHeaders() });
      if (!res.ok) {
        toast("تعذر حذف الموظف");
        return;
      }
    } catch {}
  }
  staffList = staffList.filter((s) => Number(s.id) !== Number(id));
  renderStaffList();
  toast("تم حذف حساب الموظف");
};

function renderRecentOrders() {
  loadMyOrders();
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
function activateAdminTab(tabName) {
  document.querySelectorAll(".admin-tabs .tab-btn").forEach((b) => b.classList.toggle("active", b.dataset.tab === tabName));
  document.querySelectorAll("#view-admin .tab-panel").forEach((p) => p.classList.toggle("active", p.id === `tab-${tabName}`));
}

function renderAdmin() {
  const canEdit = hasPerm("orders");
  const isAdmin = hasPerm("products");
  const canManageSettings = hasPerm("settings");
  const canSeeReports = hasPerm("reports");
  const isSuperAdmin = currentRole === "super_admin";

  const headerTitle = document.getElementById("adminHeaderTitle");
  const roleHint = document.getElementById("adminRoleHint");
  if (headerTitle && roleHint) {
    if (isSuperAdmin) {
      headerTitle.textContent = "⚙️ لوحة تحكم مدير المنصة (Super Admin)";
      roleHint.textContent = "متابعة المتاجر المشتركة، مراجعة طلبات إضافة المتاجر، وإحصائيات منصة هَديّتي";
    } else if (currentRole === "admin") {
      headerTitle.textContent = "🏪 لوحة تحكم المتجر";
      roleHint.textContent = "إدارة منتجات متجرك، الطلبات، الموظفين، التغليف، ومناطق التوصيل";
    } else {
      headerTitle.textContent = "👤 لوحة الموظف";
      roleHint.textContent = "متابعة وتنفيذ المهام والصلاحيات المخصصة لك";
    }
  }

  document.getElementById("adminAccessBanner").classList.toggle("hidden", ["admin", "staff", "super_admin"].includes(currentRole));
  document.getElementById("openAddProductBtn").classList.toggle("hidden", !isAdmin || isSuperAdmin);
  document.getElementById("openAddProductBtn").disabled = !isAdmin;
  document.querySelector('.tab-btn[data-tab="products"]')?.classList.toggle("hidden", !isAdmin || isSuperAdmin);
  document.querySelector('.tab-btn[data-tab="wraps"]')?.classList.toggle("hidden", !canManageSettings || isSuperAdmin);
  document.querySelector('.tab-btn[data-tab="zones"]')?.classList.toggle("hidden", !canManageSettings || isSuperAdmin);
  document.getElementById("kpiGrid")?.classList.toggle("hidden", !canSeeReports);
  document.querySelector(".chart-card")?.classList.toggle("hidden", !canSeeReports || isSuperAdmin);
  const storesTabBtn = document.getElementById("storesApprovalTabBtn");
  if (storesTabBtn) storesTabBtn.classList.toggle("hidden", !isSuperAdmin);

  // For Super Admin, make "طلبات المتاجر" the first active tab automatically
  if (isSuperAdmin) {
    const activeTab = document.querySelector(".admin-tabs .tab-btn.active")?.dataset.tab;
    if (!activeTab || ["products", "wraps", "zones"].includes(activeTab) || activeTab === "orders") {
      if (!window.__superAdminTabInit) {
        activateAdminTab("stores");
        window.__superAdminTabInit = true;
      }
    }
  } else {
    window.__superAdminTabInit = false;
  }

  const totalProducts = state.products.length;
  const pendingOrders = state.orders.filter((o) => o.status === "pending" || o.status === "confirmed").length;
  const preparingOrders = state.orders.filter((o) => ["preparing", "ready", "out_for_delivery", "ready_for_pickup"].includes(o.status)).length;
  const completedOrders = state.orders.filter((o) => ["delivered", "picked_up"].includes(o.status)).length;
  const revenue = state.orders.filter((o) => o.status !== "cancelled").reduce((s, o) => s + Number(o.total_amount || 0), 0);

  if (isSuperAdmin) {
    const allStores = state.stores || [];
    const approvedStores = allStores.filter((s) => s.status === "approved").length;
    const pendingStores = allStores.filter((s) => s.status === "pending").length;
    const rejectedStores = allStores.filter((s) => s.status === "rejected").length;
    document.getElementById("kpiGrid").innerHTML = `
      <div class="kpi-card"><span>🏪 إجمالي المتاجر المشتركة</span><strong>${allStores.length}</strong></div>
      <div class="kpi-card blue"><span>✅ متاجر معتمدة ونشطة</span><strong>${approvedStores}</strong></div>
      <div class="kpi-card pink"><span>⏳ طلبات بانتظار الموافقة</span><strong>${pendingStores}</strong></div>
      <div class="kpi-card"><span>✕ متاجر مرفوضة</span><strong>${rejectedStores}</strong></div>
      <div class="kpi-card pink"><span>📦 إجمالي طلبات المنصة</span><strong>${state.orders.length}</strong></div>
    `;
  } else {
    document.getElementById("kpiGrid").innerHTML = `
      <div class="kpi-card"><span>إجمالي المنتجات</span><strong>${totalProducts}</strong></div>
      <div class="kpi-card pink"><span>طلبات جديدة</span><strong>${pendingOrders}</strong></div>
      <div class="kpi-card blue"><span>قيد التجهيز / التوصيل</span><strong>${preparingOrders}</strong></div>
      <div class="kpi-card"><span>طلبات مكتملة</span><strong>${completedOrders}</strong></div>
      <div class="kpi-card pink"><span>إجمالي المبيعات</span><strong>${fmt(revenue)}</strong></div>
    `;
  }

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

  // Store Owner status banner (shows pending / approved / rejected clearly)
  const statusBanner = document.getElementById("ownerStoreStatusBanner");
  if (statusBanner) {
    if (currentRole === "admin" && authState.user?.store_id) {
      const myStore = (state.stores || []).find((s) => Number(s.id) === Number(authState.user.store_id));
      if (myStore && myStore.status === "pending") {
        statusBanner.classList.remove("hidden");
        statusBanner.style.background = "#fef3c7";
        statusBanner.style.color = "#92400e";
        statusBanner.innerHTML = `⏳ <strong>طلب إضافة متجرك "${myStore.name}" قيد المراجعة</strong> من قِبل مدير المنصة. يمكنك تجهيز منتجاتك الآن، وسيظهر متجرك للعملاء فور الموافقة!`;
      } else if (myStore && myStore.status === "rejected") {
        statusBanner.classList.remove("hidden");
        statusBanner.style.background = "#fee2e2";
        statusBanner.style.color = "#991b1b";
        statusBanner.innerHTML = `✕ <strong>تم رفض طلب متجرك "${myStore.name}"</strong> حالياً. يرجى التواصل مع مدير المنصة لمزيد من التفاصيل.`;
      } else {
        statusBanner.classList.add("hidden");
      }
    } else {
      statusBanner.classList.add("hidden");
    }
  }

  // Prominent Notification Panel (Admin, Staff & Super Admin pending stores alert)
  const pendingStoresCount = (state.stores || []).filter((s) => s.status === "pending").length;
  const storesBtnEl = document.getElementById("storesApprovalTabBtn");
  if (storesBtnEl && isSuperAdmin) {
    storesBtnEl.innerHTML =
      pendingStoresCount > 0
        ? `🏪 طلبات المتاجر <span class="notif-badge">${pendingStoresCount}</span>`
        : "🏪 طلبات المتاجر";
  }

  const pendingList = state.orders.filter((o) => o.status === "pending");
  const panel = document.getElementById("adminNotifBar");
  const panelTitle = document.getElementById("notifPanelTitle");
  const panelList = document.getElementById("notifPanelList");
  if (panel && panelTitle && panelList) {
    const showAlert = pendingList.length > 0 || unreadNewOrders > 0 || (isSuperAdmin && pendingStoresCount > 0);
    panel.classList.toggle("has-new", showAlert);
    const titleParts = [];
    if (pendingList.length > 0) titleParts.push(`${pendingList.length} طلب جديد`);
    if (isSuperAdmin && pendingStoresCount > 0) titleParts.push(`${pendingStoresCount} طلب متجر بانتظار الموافقة`);
    panelTitle.textContent = titleParts.length
      ? `🔔 يوجد ${titleParts.join(" و ")}!`
      : "🔔 إشعارات الطلبات الجديدة (لا توجد طلبات معلّقة حالياً)";
    const storeAlertHtml =
      isSuperAdmin && pendingStoresCount > 0
        ? `<div class="notif-item" style="border-color:#fbbf24;background:#fffbeb;">
            <div><strong>🏪 يوجد ${pendingStoresCount} متجر جديد ينتظر موافقتك!</strong></div>
            <button class="btn btn-sm btn-primary" onclick="document.getElementById('storesApprovalTabBtn').click()">مراجعة طلبات المتاجر</button>
          </div>`
        : "";
    panelList.innerHTML =
      storeAlertHtml +
      (pendingList.length
      ? pendingList
          .slice(0, 5)
          .map(
            (o) => `
            <div class="notif-item">
              <div>
                <strong>طلب ${o.order_number}</strong> — ${o.customer_name} (${o.customer_phone}) ·
                ${o.fulfillment_type === "delivery" ? "🚚 توصيل" : "🏬 استلام"} ·
                <span style="color:var(--pink);font-weight:800;">${fmt(o.total_amount)}</span>
              </div>
              <div style="display:flex;gap:6px;">
                <button class="btn btn-sm btn-primary" onclick="updateOrderStatus(${o.id}, 'confirmed')" ${!canEdit ? "disabled" : ""}>✓ تأكيد الطلب</button>
                <a class="btn btn-sm btn-whatsapp" href="${buildCustomerWhatsAppUrl(o)}" target="_blank" rel="noopener">واتساب</a>
              </div>
            </div>`
          )
          .join("")
      : `<div style="font-size:13px;color:var(--muted);">عندما يرسل أي عميل طلباً جديداً، سيظهر هنا فوراً مع صوت تنبيه وزر تأكيد سريع وزر واتساب.</div>`);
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
          <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;">
            <select class="role-select" onchange="updateOrderStatus(${o.id}, this.value)" ${!canEdit ? "disabled" : ""}>
              ${Object.entries(STATUS_LABELS)
                .map(([k, v]) => `<option value="${k}" ${o.status === k ? "selected" : ""}>${v}</option>`)
                .join("")}
            </select>
            <a class="btn btn-sm btn-whatsapp" href="${buildCustomerWhatsAppUrl(o)}" target="_blank" rel="noopener" title="تواصل مع العميل عبر واتساب">واتساب</a>
          </div>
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
  // Wraps & Zones Admin Lists
  const wrapsList = document.getElementById("adminWrapsList");
  if (wrapsList) {
    wrapsList.innerHTML = state.giftWraps
      .map(
        (w) => `
        <div class="setting-item">
          <div><strong>🎀 ${w.name}</strong><span>${w.fee > 0 ? fmt(w.fee) : "مجاني"}</span></div>
          ${w.name !== "بدون تغليف" ? `<button class="btn btn-sm btn-danger" onclick="deleteGiftWrap(${w.id})" ${!isAdmin ? "disabled" : ""}>حذف</button>` : ""}
        </div>`
      )
      .join("");
  }

  const zonesList = document.getElementById("adminZonesList");
  if (zonesList) {
    zonesList.innerHTML = state.deliveryZones
      .map(
        (z) => {
          const active = z.is_active !== false;
          return `
        <div class="setting-item" style="flex-direction:column;align-items:stretch;">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
            <div>
              <strong>📍 ${z.name}</strong>
              <span>${active ? `ترحيل: ${fmt(z.fee)}` : "سيكون متاحاً قريباً"}</span>
            </div>
            <span class="zone-pill ${active ? "active" : "soon"}">${active ? "متاح الآن" : "قريباً"}</span>
          </div>
          <div style="display:flex;gap:6px;margin-top:8px;flex-wrap:wrap;">
            <button class="btn btn-sm btn-outline" onclick="toggleDeliveryZone(${z.id})" ${!isAdmin ? "disabled" : ""}>${active ? "⏳ اجعله قريباً" : "✅ تفعيل التوصيل"}</button>
            <button class="btn btn-sm btn-outline" onclick="editDeliveryZone(${z.id})" ${!isAdmin ? "disabled" : ""}>تعديل</button>
            <button class="btn btn-sm btn-danger" onclick="deleteDeliveryZone(${z.id})" ${!isAdmin ? "disabled" : ""}>حذف</button>
          </div>
        </div>`;
        }
      )
      .join("");
  }

  populateDeliveryZoneSelect();

  // Super Admin Stores Approval List
  const storesList = document.getElementById("adminStoresList");
  if (storesList) {
    const allStores = state.stores || [];
    const statusMap = {
      pending: { label: "بانتظار الموافقة", cls: "soon" },
      approved: { label: "معتمد ونشط", cls: "active" },
      rejected: { label: "مرفوض", cls: "soon" },
    };
    storesList.innerHTML = allStores.length
      ? allStores
          .map((s) => {
            const st = statusMap[s.status] || { label: s.status, cls: "soon" };
            return `
            <div class="setting-item" style="flex-direction:column;align-items:stretch;">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
                <div>
                  <strong>${storeLogoHtml(s, "table-thumb")} ${s.name}</strong>
                  <span>${s.city || ""} · ${s.category || ""} · ${s.whatsapp_number || ""}</span>
                </div>
                <span class="zone-pill ${st.cls}">${st.label}</span>
              </div>
              ${
                isSuperAdmin
                  ? `<div style="display:flex;gap:6px;margin-top:8px;flex-wrap:wrap;">
                      ${s.status !== "approved" ? `<button class="btn btn-sm btn-primary" onclick="updateStoreStatus(${s.id}, 'approved')">✓ موافقة وتفعيل</button>` : ""}
                      ${s.status !== "rejected" ? `<button class="btn btn-sm btn-outline" onclick="updateStoreStatus(${s.id}, 'rejected')">✕ رفض</button>` : ""}
                      ${s.whatsapp_number ? `<a class="btn btn-sm btn-whatsapp" href="${buildStoreOwnerWhatsAppUrl(s)}" target="_blank" rel="noopener">📲 إبلاغ واتساب</a>` : ""}
                      <button class="btn btn-sm btn-danger" onclick="deleteStore(${s.id})">حذف المتجر</button>
                    </div>`
                  : ""
              }
            </div>`;
          })
          .join("")
      : `<div style="color:var(--muted);font-size:13px;">لا توجد طلبات متاجر بعد.</div>`;
  }
}

window.updateStoreStatus = async function (storeId, status) {
  if (apiOnline) {
    try {
      const res = await fetch(`${API_BASE}/api/stores/${storeId}/status`, {
        method: "PATCH",
        headers: authHeaders({ "Content-Type": "application/json" }),
        body: JSON.stringify({ status }),
      });
      if (!res.ok) {
        toast("تحديث حالة المتجر متاح لمدير المنصة (Super Admin) فقط");
        return;
      }
    } catch {}
  }
  const s = state.stores.find((x) => Number(x.id) === Number(storeId));
  if (s) s.status = status;
  saveState();
  renderAll();
  toast(status === "approved" ? "تمت الموافقة وتفعيل المتجر بنجاح! ✅" : "تم رفض طلب المتجر");
};

window.deleteStore = async function (storeId) {
  if (!confirm("هل أنت متأكد من حذف هذا المتجر؟")) return;
  if (apiOnline) {
    try {
      const res = await fetch(`${API_BASE}/api/stores/${storeId}`, {
        method: "DELETE",
        headers: authHeaders(),
      });
      if (!res.ok) {
        toast("حذف المتجر متاح لمدير المنصة (Super Admin) فقط");
        return;
      }
    } catch {}
  }
  state.stores = state.stores.filter((s) => Number(s.id) !== Number(storeId));
  saveState();
  renderAll();
  toast("تم حذف المتجر");
};

function getEditableStore() {
  const sid = authState.user?.store_id || 1;
  return state.stores.find((s) => Number(s.id) === Number(sid)) || state.stores[0] || null;
}

function populateStoreSettingsForm() {
  const card = document.getElementById("storeEditCard");
  if (!card) return;
  const canEditStore = currentRole === "admin";
  card.classList.toggle("hidden", !canEditStore);
  const store = getEditableStore();
  if (!store) return;
  pendingEditLogo = null;
  pendingEditLogoRemoved = false;
  document.getElementById("editStoreName").value = store.name || "";
  document.getElementById("editStoreCategory").value = store.category || "";
  document.getElementById("editStoreCity").value = store.city || "";
  document.getElementById("editStoreWhatsapp").value = store.whatsapp_number || "";
  document.getElementById("editStoreDesc").value = store.description || "";
  const fileEl = document.getElementById("editStoreLogoFile");
  if (fileEl) fileEl.value = "";
  const wrap = document.getElementById("editStoreLogoPreviewWrap");
  const img = document.getElementById("editStoreLogoPreview");
  if (wrap && img) {
    const resolved = resolveImageUrl(store.logo_url);
    if (resolved) {
      img.src = resolved;
      wrap.classList.remove("hidden");
    } else {
      img.src = "";
      wrap.classList.add("hidden");
    }
  }
}

window.toggleDeliveryZone = async function (id) {
  const zone = state.deliveryZones.find((z) => Number(z.id) === Number(id));
  if (!zone) return;
  const nextActive = zone.is_active === false;
  if (apiOnline) {
    try {
      const res = await fetch(`${API_BASE}/api/delivery-zones/${id}`, {
        method: "PATCH",
        headers: authHeaders({ "Content-Type": "application/json" }),
        body: JSON.stringify({ name: zone.name, fee: Number(zone.fee) || 0, is_active: nextActive }),
      });
      if (res.status === 401 || res.status === 403) {
        toast("التعديل متاح للمدير (Admin) فقط");
        return;
      }
    } catch {}
  }
  zone.is_active = nextActive;
  saveState();
  renderAdmin();
  toast(nextActive ? `تم تفعيل التوصيل لمنطقة "${zone.name}"` : `تم تحويل "${zone.name}" إلى: قريباً`);
};

window.editDeliveryZone = async function (id) {
  const zone = state.deliveryZones.find((z) => Number(z.id) === Number(id));
  if (!zone) return;
  const newName = prompt("اسم المنطقة:", zone.name);
  if (newName === null || !newName.trim()) return;
  const newFeeStr = prompt("سعر الترحيل (ج.س):", String(zone.fee));
  if (newFeeStr === null) return;
  const newFee = Number(newFeeStr);
  if (Number.isNaN(newFee) || newFee < 0) {
    toast("يرجى إدخال سعر صحيح");
    return;
  }
  if (apiOnline) {
    try {
      const res = await fetch(`${API_BASE}/api/delivery-zones/${id}`, {
        method: "PATCH",
        headers: authHeaders({ "Content-Type": "application/json" }),
        body: JSON.stringify({ name: newName.trim(), fee: newFee, is_active: zone.is_active !== false }),
      });
      if (res.status === 401 || res.status === 403) {
        toast("التعديل متاح للمدير (Admin) فقط");
        return;
      }
    } catch {}
  }
  zone.name = newName.trim();
  zone.fee = newFee;
  saveState();
  renderAdmin();
  toast(`تم تعديل سعر التوصيل لمنطقة "${zone.name}" إلى ${fmt(newFee)}`);
};

window.deleteGiftWrap = async function (id) {
  if (apiOnline) {
    try {
      const res = await fetch(`${API_BASE}/api/gift-wraps/${id}`, { method: "DELETE", headers: authHeaders() });
      if (res.status === 401 || res.status === 403) {
        toast("هذا الإجراء للمدير (Admin) فقط");
        return;
      }
    } catch {}
  }
  state.giftWraps = state.giftWraps.filter((w) => Number(w.id) !== Number(id));
  saveState();
  renderAdmin();
  toast("تم حذف نوع التغليف");
};

window.deleteDeliveryZone = async function (id) {
  if (apiOnline) {
    try {
      const res = await fetch(`${API_BASE}/api/delivery-zones/${id}`, { method: "DELETE", headers: authHeaders() });
      if (res.status === 401 || res.status === 403) {
        toast("هذا الإجراء للمدير (Admin) فقط");
        return;
      }
    } catch {}
  }
  state.deliveryZones = state.deliveryZones.filter((z) => Number(z.id) !== Number(id));
  saveState();
  renderAdmin();
  toast("تم حذف منطقة التوصيل");
};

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

function renderPendingGallery() {
  const strip = document.getElementById("prodGalleryStrip");
  if (!strip) return;
  strip.innerHTML = pendingGallery
    .map(
      (item, i) => `
      <div class="gallery-thumb ${i === 0 ? "active" : ""}" title="${i === 0 ? "الصورة الرئيسية" : "صورة إضافية"}">
        <img src="${resolveImageUrl(item.dataUrl || item.url)}" alt="صورة ${i + 1}" />
        <button type="button" class="remove-thumb" onclick="removePendingImage(${i})">×</button>
      </div>`
    )
    .join("");
}

window.removePendingImage = function (idx) {
  pendingGallery.splice(idx, 1);
  renderPendingGallery();
};

window.openEditProduct = function (id) {
  const p = state.products.find((x) => Number(x.id) === Number(id));
  if (!p) return;
  populateCategorySelect();
  pendingGallery = parseGallery(p).map((url) => ({ url, dataUrl: null, filename: "" }));
  document.getElementById("productFormTitle").textContent = "تعديل المنتج";
  document.getElementById("prodId").value = p.id;
  document.getElementById("prodName").value = p.name;
  document.getElementById("prodCategory").value = p.category_id;
  document.getElementById("prodEmoji").value = p.image_emoji || "🎁";
  document.getElementById("prodPrice").value = p.price;
  document.getElementById("prodStock").value = p.stock_qty;
  document.getElementById("prodDesc").value = p.description || "";
  document.getElementById("prodImageFile").value = "";
  document.getElementById("prodImageUrl").value = "";
  renderPendingGallery();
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
  const finalUrls = [];

  for (const item of pendingGallery) {
    if (item.url) {
      finalUrls.push(item.url);
    } else if (item.dataUrl) {
      if (apiOnline) {
        try {
          const upRes = await fetch(`${API_BASE}/api/products/upload-image`, {
            method: "POST",
            headers: authHeaders({ "Content-Type": "application/json" }),
            body: JSON.stringify({ filename: item.filename, data_url: item.dataUrl }),
          });
          if (upRes.status === 401 || upRes.status === 403) {
            toast("رفع الصور متاح للمدير (Admin) فقط — يرجى تسجيل الدخول");
            return;
          }
          if (upRes.ok) {
            const upData = await upRes.json();
            finalUrls.push(upData.image_url);
          } else {
            finalUrls.push(item.dataUrl);
          }
        } catch {
          finalUrls.push(item.dataUrl);
        }
      } else {
        finalUrls.push(item.dataUrl);
      }
    }
  }

  const data = {
    name: document.getElementById("prodName").value.trim(),
    category_id: Number(document.getElementById("prodCategory").value),
    image_emoji: document.getElementById("prodEmoji").value.trim() || "🎁",
    image_url: finalUrls[0] || null,
    gallery_json: JSON.stringify(finalUrls),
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
  renderStoresStrip();
  renderCategories();
  renderProducts();
  renderCart();
  renderRecentOrders();
  renderAdmin();
  populateStoreSettingsForm();
  loadStaffList();
}

/* Events */
document.addEventListener("DOMContentLoaded", () => {
  updateAuthUI();
  renderAll();
  if (authState.user?.role === "super_admin") {
    switchView("superadmin");
  } else if (authState.user && ["admin", "staff"].includes(authState.user.role)) {
    switchView("admin");
  }
  tryConnectBackend();

  // Super Admin dedicated listeners
  document.getElementById("saRefreshBtn")?.addEventListener("click", async () => {
    await loadSuperAdminOverview();
    toast("تم تحديث إحصائيات المنصة ✅");
  });

  document.getElementById("saChangePwBtn")?.addEventListener("click", () => {
    document.getElementById("saPwModal").classList.remove("hidden");
  });

  document.querySelectorAll("#saFilterChips .chip").forEach((btn) => {
    btn.addEventListener("click", () => {
      saFilter = btn.dataset.safilter;
      document.querySelectorAll("#saFilterChips .chip").forEach((c) => c.classList.remove("active"));
      btn.classList.add("active");
      renderSuperAdmin();
    });
  });

  document.getElementById("saChangePwForm")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const current_password = document.getElementById("saCurPw").value;
    const new_password = document.getElementById("saNewPw").value;
    if (apiOnline && authState.token) {
      try {
        const res = await fetch(`${API_BASE}/api/auth/change-password`, {
          method: "POST",
          headers: authHeaders({ "Content-Type": "application/json" }),
          body: JSON.stringify({ current_password, new_password }),
        });
        const data = await res.json();
        if (!res.ok) {
          toast(data.detail || "تعذر تغيير كلمة المرور");
          return;
        }
        e.target.reset();
        document.getElementById("saPwModal").classList.add("hidden");
        toast("تم تغيير كلمة مرور مدير النظام بنجاح! 🔐");
        return;
      } catch {}
    }
    e.target.reset();
    document.getElementById("saPwModal").classList.add("hidden");
    toast("تم تحديث كلمة المرور");
  });

  // Password show/hide toggles
  document.querySelectorAll(".pw-toggle").forEach((btn) => {
    btn.addEventListener("click", () => {
      const input = document.getElementById(btn.dataset.target);
      if (!input) return;
      const show = input.type === "password";
      input.type = show ? "text" : "password";
      btn.textContent = show ? "🙈" : "👁";
    });
  });

  // Add staff form
  document.getElementById("addStaffForm")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const permissions = Array.from(document.querySelectorAll('input[name="staffPerm"]:checked')).map((el) => el.value);
    const payload = {
      full_name: document.getElementById("staffNameInput").value.trim(),
      phone: document.getElementById("staffPhoneInput").value.trim(),
      email: document.getElementById("staffEmailInput").value.trim().toLowerCase(),
      password: document.getElementById("staffPwInput").value,
      permissions: permissions.length ? permissions : ["orders"],
    };
    let created = null;
    if (apiOnline && authState.token) {
      try {
        const res = await fetch(`${API_BASE}/api/staff`, {
          method: "POST",
          headers: authHeaders({ "Content-Type": "application/json" }),
          body: JSON.stringify(payload),
        });
        const data = await res.json();
        if (!res.ok) {
          toast(data.detail || "تعذر إضافة الموظف");
          return;
        }
        created = data;
      } catch {}
    }
    staffList.unshift(
      created || { id: Date.now(), ...payload, role: "staff", permissions_json: JSON.stringify(payload.permissions) }
    );
    e.target.reset();
    renderStaffList();
    toast(`تمت إضافة الموظف "${payload.full_name}" بصلاحياته المخصصة ✅`);
  });

  // Change password form
  document.getElementById("changePasswordForm")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const current_password = document.getElementById("setCurrentPw").value;
    const new_password = document.getElementById("setNewPw").value;
    if (apiOnline && authState.token) {
      try {
        const res = await fetch(`${API_BASE}/api/auth/change-password`, {
          method: "POST",
          headers: authHeaders({ "Content-Type": "application/json" }),
          body: JSON.stringify({ current_password, new_password }),
        });
        const data = await res.json();
        if (!res.ok) {
          toast(data.detail || "تعذر تغيير كلمة المرور");
          return;
        }
        e.target.reset();
        toast("تم تغيير كلمة المرور بنجاح! 🔐");
        return;
      } catch {}
    }
    e.target.reset();
    toast("تم تحديث كلمة المرور (وضع العرض المحلي)");
  });

  // Edit store info form
  document.getElementById("editStoreLogoFile")?.addEventListener("change", (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      pendingEditLogo = { dataUrl: reader.result, filename: file.name };
      pendingEditLogoRemoved = false;
      const img = document.getElementById("editStoreLogoPreview");
      const wrap = document.getElementById("editStoreLogoPreviewWrap");
      if (img && wrap) {
        img.src = reader.result;
        wrap.classList.remove("hidden");
      }
    };
    reader.readAsDataURL(file);
  });

  document.getElementById("clearEditStoreLogoBtn")?.addEventListener("click", () => {
    pendingEditLogo = null;
    pendingEditLogoRemoved = true;
    document.getElementById("editStoreLogoFile").value = "";
    document.getElementById("editStoreLogoPreviewWrap")?.classList.add("hidden");
  });

  document.getElementById("editStoreForm")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const store = getEditableStore();
    if (!store) return;
    let logo_url = pendingEditLogoRemoved ? null : store.logo_url || null;
    if (pendingEditLogo) {
      if (apiOnline) {
        try {
          const upRes = await fetch(`${API_BASE}/api/stores/upload-logo`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ filename: pendingEditLogo.filename, data_url: pendingEditLogo.dataUrl }),
          });
          if (upRes.ok) {
            const upData = await upRes.json();
            logo_url = upData.logo_url;
          } else {
            logo_url = pendingEditLogo.dataUrl;
          }
        } catch {
          logo_url = pendingEditLogo.dataUrl;
        }
      } else {
        logo_url = pendingEditLogo.dataUrl;
      }
    }
    const payload = {
      name: document.getElementById("editStoreName").value.trim(),
      logo_url,
      category: document.getElementById("editStoreCategory").value.trim(),
      city: document.getElementById("editStoreCity").value.trim(),
      whatsapp_number: document.getElementById("editStoreWhatsapp").value.trim(),
      description: document.getElementById("editStoreDesc").value.trim(),
    };
    if (apiOnline && authState.token) {
      try {
        const res = await fetch(`${API_BASE}/api/stores/${store.id}`, {
          method: "PATCH",
          headers: authHeaders({ "Content-Type": "application/json" }),
          body: JSON.stringify(payload),
        });
        if (!res.ok) {
          const err = await res.json();
          toast(err.detail || "تعذر تعديل بيانات المتجر");
          return;
        }
      } catch {}
    }
    Object.assign(store, payload);
    pendingEditLogo = null;
    pendingEditLogoRemoved = false;
    saveState();
    renderAll();
    toast("تم حفظ تعديلات المتجر بنجاح! ✅");
  });

  ["openStoreRequestBtn", "heroOpenStoreBtn", "ctaOpenStoreBtn"].forEach((id) => {
    document.getElementById(id)?.addEventListener("click", () => {
      document.getElementById("storeRequestModal").classList.remove("hidden");
    });
  });

  const syncHeroSearch = () => {
    const val = document.getElementById("heroSearchInput")?.value || "";
    searchQuery = val;
    const catSearch = document.getElementById("searchInput");
    if (catSearch) catSearch.value = val;
    renderProducts();
    document.getElementById("catalog")?.scrollIntoView({ behavior: "smooth" });
  };
  document.getElementById("heroSearchBtn")?.addEventListener("click", syncHeroSearch);
  document.getElementById("heroSearchInput")?.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      syncHeroSearch();
    }
  });

  document.getElementById("reqStoreLogoFile")?.addEventListener("change", (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      pendingReqLogo = { dataUrl: reader.result, filename: file.name };
      const img = document.getElementById("reqStoreLogoPreview");
      const wrap = document.getElementById("reqStoreLogoPreviewWrap");
      if (img && wrap) {
        img.src = reader.result;
        wrap.classList.remove("hidden");
      }
    };
    reader.readAsDataURL(file);
  });

  document.getElementById("clearReqStoreLogoBtn")?.addEventListener("click", () => {
    pendingReqLogo = null;
    document.getElementById("reqStoreLogoFile").value = "";
    document.getElementById("reqStoreLogoPreviewWrap")?.classList.add("hidden");
  });

  document.getElementById("storeRequestForm")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    let logo_url = null;
    if (pendingReqLogo) {
      if (apiOnline) {
        try {
          const upRes = await fetch(`${API_BASE}/api/stores/upload-logo`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ filename: pendingReqLogo.filename, data_url: pendingReqLogo.dataUrl }),
          });
          if (upRes.ok) {
            const upData = await upRes.json();
            logo_url = upData.logo_url;
          } else {
            logo_url = pendingReqLogo.dataUrl;
          }
        } catch {
          logo_url = pendingReqLogo.dataUrl;
        }
      } else {
        logo_url = pendingReqLogo.dataUrl;
      }
    }
    const payload = {
      store_name: document.getElementById("reqStoreName").value.trim(),
      logo_url,
      logo_emoji: "🏪",
      category: document.getElementById("reqStoreCategory").value.trim() || "هدايا ومنوعات",
      city: document.getElementById("reqStoreCity").value.trim(),
      whatsapp_number: document.getElementById("reqStoreWhatsapp").value.trim(),
      owner_name: document.getElementById("reqOwnerName").value.trim(),
      owner_email: document.getElementById("reqOwnerEmail").value.trim().toLowerCase(),
      owner_password: document.getElementById("reqOwnerPassword").value,
      description: document.getElementById("reqStoreDesc").value.trim(),
    };
    let created = null;
    if (apiOnline) {
      try {
        const res = await fetch(`${API_BASE}/api/stores/request`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const data = await res.json();
        if (!res.ok) {
          toast(data.detail || "تعذر إرسال طلب المتجر");
          return;
        }
        created = data;
      } catch {}
    }
    state.stores.unshift(
      created || {
        id: Date.now(),
        name: payload.store_name,
        logo_url: payload.logo_url,
        logo_emoji: payload.logo_emoji,
        category: payload.category,
        city: payload.city,
        whatsapp_number: payload.whatsapp_number,
        status: "pending",
      }
    );
    pendingReqLogo = null;
    document.getElementById("reqStoreLogoPreviewWrap")?.classList.add("hidden");
    saveState();
    e.target.reset();
    document.getElementById("storeRequestModal").classList.add("hidden");
    toast("تم إرسال طلب إضافة متجرك بنجاح! بانتظار موافقة مدير المنصة ⏳");
    renderAll();

    // Offer instant WhatsApp notification to platform Super Admin
    const waMsg = `مرحباً مدير منصة هَديّتي 🎁\nطلب إضافة متجر جديد:\n• المتجر: ${payload.store_name}\n• التصنيف: ${payload.category}\n• المدينة: ${payload.city}\n• صاحب المتجر: ${payload.owner_name}\n• البريد: ${payload.owner_email}\n• الواتساب: ${payload.whatsapp_number}`;
    if (confirm("تم تسجيل طلب متجرك!\nهل تريد إرسال إشعار فوري لمدير المنصة عبر واتساب لتسريع الموافقة؟")) {
      window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(waMsg)}`, "_blank", "noopener");
    }
  });

  document.getElementById("refreshOrdersBtn")?.addEventListener("click", async () => {
    await pollNewOrders();
    toast("تم تحديث قائمة الطلبات");
  });

  document.getElementById("markNotifReadBtn")?.addEventListener("click", () => {
    unreadNewOrders = 0;
    updateAdminNotifBadge();
    toast("تم تعليم الإشعارات كمقروءة");
  });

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

  document.getElementById("forgotPwBtn")?.addEventListener("click", async () => {
    const email = (document.getElementById("loginEmail").value || prompt("أدخل بريدك الإلكتروني لاستعادة كلمة المرور:") || "").trim();
    if (!email) return;
    if (apiOnline) {
      try {
        const res = await fetch(`${API_BASE}/api/auth/forgot-password`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email }),
        });
        const data = await res.json();
        toast(data.message || "تم استلام طلب الاستعادة");
        return;
      } catch {}
    }
    toast("تم استلام طلب الاستعادة — تواصل مع مدير المنصة لإعادة التعيين");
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
        if (data.user.role === "super_admin") {
          switchView("superadmin");
        } else if (["admin", "staff"].includes(data.user.role)) {
          switchView("admin");
        }
        toast(`أهلاً بك يا ${data.user.full_name} 👋`);
        return;
      } catch {}
    }
    // Offline demo fallback
    if (email === "superadmin@hadiyati.com" && password === "super123") {
      authState = { token: "demo", user: { full_name: "مدير منصة هَديّتي", email, role: "super_admin" } };
    } else if (email === "admin@holagifts.com" && password === "admin123") {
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
    if (authState.user.role === "super_admin") {
      switchView("superadmin");
    } else if (["admin", "staff"].includes(authState.user.role)) {
      switchView("admin");
    }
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

  document.getElementById("storeDetailSearch")?.addEventListener("input", (e) => {
    storeDetailQuery = e.target.value;
    if (selectedStoreId !== "all") renderStoreDetailPage(selectedStoreId);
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
    populateDeliveryZoneSelect();
    updateCheckoutSummary();
    document.getElementById("checkoutModal").classList.remove("hidden");
  });

  document.getElementById("custAddress").addEventListener("input", updateCheckoutSummary);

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
    pendingGallery = [];
    document.getElementById("productFormTitle").textContent = "إضافة منتج جديد";
    document.getElementById("productForm").reset();
    document.getElementById("prodId").value = "";
    renderPendingGallery();
    document.getElementById("productFormModal").classList.remove("hidden");
  });

  document.getElementById("prodImageFile").addEventListener("change", (e) => {
    const files = Array.from(e.target.files || []);
    files.forEach((file) => {
      if (file.size > 5 * 1024 * 1024) {
        toast(`تخطي ${file.name} (أكبر من 5 ميجابايت)`);
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        pendingGallery.push({ url: null, dataUrl: reader.result, filename: file.name });
        renderPendingGallery();
      };
      reader.readAsDataURL(file);
    });
    e.target.value = "";
  });

  document.getElementById("addImageUrlBtn").addEventListener("click", () => {
    const input = document.getElementById("prodImageUrl");
    const url = input.value.trim();
    if (!url) return;
    pendingGallery.push({ url, dataUrl: null, filename: "" });
    input.value = "";
    renderPendingGallery();
  });

  document.getElementById("addWrapForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const name = document.getElementById("wrapNameInput").value.trim();
    const fee = Number(document.getElementById("wrapFeeInput").value) || 0;
    let created = null;
    if (apiOnline) {
      try {
        const res = await fetch(`${API_BASE}/api/gift-wraps`, {
          method: "POST",
          headers: authHeaders({ "Content-Type": "application/json" }),
          body: JSON.stringify({ name, fee }),
        });
        if (res.status === 401 || res.status === 403) {
          toast("الإضافة متاحة للمدير (Admin) فقط");
          return;
        }
        if (res.ok) created = await res.json();
      } catch {}
    }
    state.giftWraps.push(created || { id: Date.now(), name, fee });
    saveState();
    e.target.reset();
    renderAdmin();
    toast(`تمت إضافة التغليف: ${name}`);
  });

  document.getElementById("addZoneForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const name = document.getElementById("zoneNameInput").value.trim();
    const fee = Number(document.getElementById("zoneFeeInput").value) || 0;
    const is_active = document.getElementById("zoneActiveInput").value === "true";
    let created = null;
    if (apiOnline) {
      try {
        const res = await fetch(`${API_BASE}/api/delivery-zones`, {
          method: "POST",
          headers: authHeaders({ "Content-Type": "application/json" }),
          body: JSON.stringify({ name, fee, is_active }),
        });
        if (res.status === 401 || res.status === 403) {
          toast("الإضافة متاحة للمدير (Admin) فقط");
          return;
        }
        if (res.ok) created = await res.json();
      } catch {}
    }
    state.deliveryZones.push(created || { id: Date.now(), name, fee, is_active });
    saveState();
    e.target.reset();
    renderAdmin();
    toast(is_active ? `تمت إضافة منطقة التوصيل: ${name}` : `تمت إضافة "${name}" كمنطقة قريباً`);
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
