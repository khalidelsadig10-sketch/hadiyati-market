# Hola Gifts – Online Store | متجر هولا للهدايا

منصة تجارة إلكترونية متكاملة لمتجر **Hola For Gifts (هولا للهدايا)** مصممة لتكون مشروع Portfolio احترافي وقابل للتقديم لصاحب المتجر والتطوير إلى تطبيق هاتف لاحقاً.

## المميزات الرئيسية (MVP)
- **واجهة متجر عربية (`RTL`) متجاوبة + جاهزة كـ `PWA`**:
  - الصفحة الرئيسية والعروض والتصنيفات
  - البحث والتصفية حسب القسم والسعر
  - تفاصيل المنتج مع **تغليف خاص ورسالة تهنئة**
  - سلة المشتريات وحساب الإجمالي تلقائياً
  - إتمام الطلب مع خياري **التوصيل إلى العنوان** أو **الاستلام من المتجر**
  - متابعة حالة الطلب (`Pending → Confirmed → Preparing → Ready → Out for Delivery / Picked Up → Delivered`)
- **لوحة تحكم صاحب المتجر والموظف (Admin / Staff)**:
  - إحصائيات سريعة (المنتجات، الطلبات الجديدة، قيد التجهيز، المكتملة، المبيعات)
  - إضافة / تعديل / حذف المنتجات وإدارة المخزون
  - استقبال الطلبات وتحديث حالتها مباشرة
  - صلاحيات واضحة بين `Admin` و `Staff` و `Customer`
- **قاعدة بيانات MySQL** (`database/schema.sql`) متكاملة بجميع الجداول الأساسية.
- **Backend باستخدام Python FastAPI** (`backend/`) يعمل فوراً بـ SQLite للتجربة السريعة أو MySQL عبر متغير البيئة `DATABASE_URL`.

## هيكل المشروع
```text
E:\Holla
├── database/
│   └── schema.sql          # مخطط MySQL الكامل + بيانات تجريبية
├── backend/
│   ├── main.py             # نقاط نهاية API بـ FastAPI
│   ├── database.py         # إعداد SQLAlchemy (SQLite / MySQL)
│   ├── models.py           # جداول قاعدة البيانات
│   ├── schemas.py          # نماذج Pydantic
│   ├── requirements.txt    # حزم Python المطلوبة
│   └── .env.example        # مثال إعدادات الاتصال بـ MySQL
├── frontend/
│   ├── index.html          # واجهة المتجر + لوحة التحكم
│   ├── styles.css          # الهوية البصرية (Pink / Blue / White / Dark)
│   ├── app.js              # منطق السلة، التخصيص، التتبع، Auth، ولوحة التحكم
│   ├── images/             # صور المنتجات المخصصة (SVG)
│   ├── manifest.json       # إعدادات PWA
│   └── sw.js               # Service Worker للـ PWA
├── mobile/
│   ├── pubspec.yaml        # اعتماديات تطبيق Flutter
│   ├── lib/main.dart       # الشاشة الرئيسية لتطبيق الهاتف
│   ├── lib/api_service.dart# الاتصال بـ FastAPI Backend
│   └── lib/models.dart     # نماذج البيانات
└── README.md
```

## طريقة التشغيل

### الحسابات التجريبية
حسابات `admin@holagifts.com` و`staff@holagifts.com` تُنشأ فقط عند تفعيل `ENABLE_DEMO_ACCOUNTS=true` في بيئة التطوير والاختبار. لا تستخدمها في الإنتاج، ولا تفعّلها على خادم عام. أنشئ حساب مدير المنصة من متغيرات `SUPERADMIN_EMAIL` و`SUPERADMIN_PASSWORD`.

### 1. تجربة الواجهة فوراً (بدون تشغيل أي سيرفر)
افتح الملف `frontend/index.html` مباشرة في المتصفح (يعمل فوراً ببيانات تجريبية محفوظة في `localStorage`، ويتصل تلقائياً بالـ Backend إذا كان شغالاً على `http://127.0.0.1:8000`).

### 2. تشغيل الـ Backend (FastAPI)
```powershell
cd E:\Holla\backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload
```
ثم افتح التوثيق التفاعلي على: `http://127.0.0.1:8000/docs`

### 3. تفعيل MySQL (اختياري)
1. شغّل `database/schema.sql` في MySQL Server أو MySQL Workbench.
2. انسخ `backend/.env.example` إلى `backend/.env` وضع كلمة مرور `root`:
   ```env
   DATABASE_URL=mysql+pymysql://root:YOUR_PASSWORD@127.0.0.1:3306/hola_gifts
   ```

### 4. تشغيل الاختبارات الآلية (Backend)
```powershell
cd E:\Holla\backend
.venv\Scripts\python.exe test_api.py
```

### 5. النشر السريع عبر Docker
```powershell
docker compose up --build
```


## النشر البديل عبر Northflank

راجع [دليل Northflank مع TiDB](./NORTHFLANK-DEPLOY.md). يشرح إنشاء خدمة FastAPI مع الإبقاء على واجهة Cloudflare Pages وقاعدة TiDB الحالية.


## Production deployment
راجع [DEPLOYMENT.md](./DEPLOYMENT.md) لقائمة إعدادات الإنتاج، ربط Render وواجهة Cloudflare Pages، وفحوصات ما قبل الإطلاق.
