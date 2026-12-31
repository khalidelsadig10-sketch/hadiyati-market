# نشر هَديّتي على Northflank (Developer Sandbox)

## شكل النشر المقترح

- الواجهة الأمامية: Cloudflare Pages الحالية `https://hadiyati-market.pages.dev`.
- الخادم الخلفي: FastAPI على Northflank.
- قاعدة البيانات: TiDB Cloud Starter الحالية، بدون نقل أو حذف.
- صور المنتجات والشعارات: مجلد `/app/uploads` على Volume دائم في Northflank.

لا تنشئ قاعدة بيانات جديدة على Northflank الآن ولا تستورد ملف SQL؛ قاعدة TiDB الحالية هي قاعدة التطبيق التي نحاول استخدامها.

## قبل البدء: التكلفة والتحقق

Northflank Developer Sandbox مجاني ويشمل حتى خدمتين ومهمتين مجدولتين وقاعدة بيانات واحدة، وحداً يصل إلى 20 دولاراً شهرياً من موارد Northflank Cloud، مع تشغيل دائم دون إيقاف تلقائي. لكن Northflank يشترط وسيلة دفع صالحة لإنشاء الموارد. وتقول الوثائق إن إضافة البطاقة وحدها لا تفرض رسماً؛ الرسوم تكون عند استخدام موارد مدفوعة. لا تختَر Pay as you go ولا أي موارد خارج Sandbox، وراقب صفحة الاستخدام والفوترة. الخطة موجهة للتجربة وليست إنتاجاً تجارياً مضموناً.

## 1. إنشاء الحساب والمشروع

1. افتح https://app.northflank.com/.
2. سجّل الدخول أو أنشئ حساباً.
3. عند اختيار الخطة اختر **Developer Sandbox (Free)**، وليس Pay as you go.
4. أضف وسيلة دفع صالحة إذا طلبها الحساب للتحقق. لا تشارك بيانات البطاقة مع أي شخص.
5. اضغط **Create project**.
6. اسم المشروع: `hadiyati-market`.
7. Deployment target: `Northflank Cloud`.
8. Region: **Europe West Frankfurt** (`europe-west-frankfurt`) لقربها من قاعدة TiDB الحالية في Frankfurt.
9. أنشئ المشروع.

## 2. إنشاء خدمة الـ Backend من GitHub

1. داخل المشروع افتح **Services → Create service**.
2. اختر **Combined service**.
3. اسم الخدمة: `hadiyati-api`.
4. اربط GitHub إذا طلب منك، ثم اختر المستودع:
   `khalidelsadig10-sketch/hadiyati-market`
5. Branch: `production-readiness` until CI passes and the pull request is merged; use `master` after merge..
6. Build type: **Dockerfile**.
7. Dockerfile location: `/Dockerfile`.
8. Build context: `/` (جذر المستودع).
9. تأكد أن الخدمة تستخدم مورد Sandbox مجاني. لا تختر خطة مدفوعة أو تضاعف عدد النسخ.

## 3. إعداد المنفذ العام

في **Configure → Networking → Add port**:
- Port: `8000`
- Protocol: `HTTP`
- Accessibility: `Public`
- Name: `api`

احفظ. سيُنشئ Northflank عنوان HTTPS للخدمة.

## 4. إعداد متغيرات الاتصال والأسرار

في الخدمة افتح **Variables** وأضف:

| Variable | Value |
|---|---|
| `DATABASE_URL` | `mysql+pymysql://USER:PASSWORD@HOST:PORT/test` مع استبدال القيم بمعلومات TiDB الفعلية |
| `DB_SSL` | `true` |
| `AUTO_INIT_DB` | `false` for the existing TiDB database; do not enable until schema compatibility and backups are verified. |
| `ALLOWED_ORIGINS` | `https://hadiyati-market.pages.dev` |
| `SECRET_KEY` | قيمة طويلة عشوائية خاصة بالتطبيق |
| `SUPERADMIN_EMAIL` | بريد مدير المنصة الذي تختاره |
| `SUPERADMIN_PASSWORD` | كلمة مرور قوية جديدة تختارها |
| `SUPERADMIN_PHONE` | رقم هاتف بصيغة دولية (اختياري) |

**لا تضع كلمات المرور في GitHub أو هذا الملف أو المحادثة.** أدخلها في Variables/Secrets داخل Northflank فقط. إذا احتوت كلمة مرور TiDB على رموز خاصة مثل `@` أو `:` أو `/`، يجب ترميزها URL-encoding داخل DATABASE_URL.

لا تغيّر `AUTO_INIT_DB=false` الآن. عند أول تشغيل نتحقق من وجود الجداول وتوافقها. لا تسمح للتطبيق بإنشاء أو تعديل الجداول قبل فحص قاعدة TiDB الحالية.

## 5. الاحتفاظ بصور المنتجات والشعارات

التطبيق يحفظ الملفات في `/app/uploads`. تخزين الحاوية المؤقت وحده قد يفقد الملفات عند إعادة إنشاء الحاوية.

من إعدادات الخدمة أضف **Persistent Volume**:
- Mount path: `/app/uploads`
- Size: ابدأ بـ `1 GiB` إذا كان خيار الحجم متاحاً ضمن حدود Sandbox.

التخزين الدائم له تكلفة منفصلة معلنة قدرها نحو $0.11657 لكل GiB شهرياً؛ راقب إجمالي الموارد قبل الحفظ ولا تتجاوز حد Sandbox.

## 6. فحص TiDB

TiDB Cloud Starter يستخدم MySQL protocol. الاتصال من Northflank سيكون اتصال MySQL مباشر عبر TLS باستخدام PyMySQL، وليس Hyperdrive. في TiDB افتح **Networking / IP Access List** وتحقق من أن اتصال الخدمة مسموح. قواعد TiDB Starter العامة تسمح افتراضياً لكل العناوين ما لم تغيّرها يدوياً؛ لا تضف قاعدة واسعة جديدة إذا كانت القاعدة الافتراضية ما زالت كما هي.

## 7. البناء والتحقق

1. اضغط **Create service** أو **Deploy**.
2. تابع Build logs حتى ينتهي البناء.
3. افتح رابط الخدمة الذي ينتهي عادةً بـ `.code.run`.
4. افتح المسار `/` للتحقق من استجابة API.
5. يجب أن يعرض JSON:
   - `status: ok`
   - `database_connected: true`
   - `database_schema_ready: true`

إذا كان `database_schema_ready` يساوي false، لا تفعّل التهيئة التلقائية؛ افحص أسماء الجداول والأعمدة في TiDB أولاً.

## 8. ربط الواجهة الأمامية

بعد أن تعطيني رابط API العام، سأحدّث `frontend/config.js` إلى ذلك الرابط وأرفع التعديل على GitHub. Cloudflare Pages سيعيد نشر الواجهة تلقائياً. لا تستبدل عنوان API بعنوان محلي `127.0.0.1`.

بعد اكتمال هذا الربط سنختبر تسجيل الدخول وحساب مدير النظام. حساب المدير لا يُعتبر جاهزاً حتى نتحقق من وجود جدول users وتوافقه مع نموذج المشروع.
