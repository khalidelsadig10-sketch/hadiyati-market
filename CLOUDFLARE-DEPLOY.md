# نشر Backend هَديّتي على Cloudflare Workers

هذا الإعداد يشغّل FastAPI على Python Workers، ويستخدم Hyperdrive للاتصال بقاعدة MySQL/TiDB، وR2 لحفظ الصور بشكل دائم.

## الملفات المطلوبة
- `backend/worker.py`: مدخل Cloudflare Worker.
- `pyproject.toml`: اعتماديات Python Workers.
- `wrangler.jsonc`: إعداد Worker وربط Hyperdrive وR2.

## قبل النشر من لوحة Cloudflare

1. من **Storage & databases → Hyperdrive** أنشئ إعداداً باسم `hadiyati-tidb`.
2. استخدم معلومات الاتصال التي يعرضها زر **Connect** في TiDB Cloud. لا تفترض اسم قاعدة أو منفذاً من عندك؛ استخدم القيم الظاهرة في TiDB.
3. عند إدخال Connection String داخل Cloudflare فقط، تأكد من اختيار بروتوكول MySQL وقاعدة البيانات الصحيحة. لا تضع كلمة السر أو الرابط في GitHub أو المحادثة.
4. انسخ **Hyperdrive configuration ID** الناتج، واستبدل قيمة `REPLACE_WITH_HYPERDRIVE_CONFIG_ID` في `wrangler.jsonc`.
5. من **R2 Object Storage** أنشئ bucket باسم `hadiyati-market-uploads` (أو غيّر الاسم في `wrangler.jsonc` ليطابق اسم الـ bucket الذي أنشأته).
6. اربط مستودع GitHub مع **Workers Builds**، واجعل جذر المشروع هو جذر المستودع، وأمر النشر:
   `uv run pywrangler deploy`.

## الأسرار (لا تحفظها في GitHub)

من إعدادات Worker → Settings → Variables and Secrets أضف:
- `SECRET_KEY` — قيمة عشوائية قوية.
- `SUPERADMIN_EMAIL` — بريد مدير المنصة الذي ستستخدمه.
- `SUPERADMIN_PASSWORD` — كلمة مرور قوية تختارها أنت.
- `SUPERADMIN_PHONE` — رقم الهاتف بصيغة دولية (اختياري).

لا تفعّل تهيئة قاعدة البيانات تلقائياً الآن. المتغير `AUTO_INIT_DB` مضبوط على `false` عمداً حتى نفحص بنية قاعدة TiDB الحالية. بعد التأكد من أن قاعدة البيانات فارغة أو أن مخططها مطابق لنماذج المشروع، يمكن تفعيل التهيئة مرة واحدة. عند تفعيلها، يشترط وجود `SUPERADMIN_PASSWORD` كـ Secret.

## فحص الاتصال

بعد النشر افتح:
- `https://<worker-domain>/`
- `https://<worker-domain>/docs`

يعرض المسار الأول `database_connected` و`database_schema_ready`. لا تربط واجهة Pages بعنوان API قبل أن يظهر اتصال قاعدة البيانات ويكون المخطط جاهزاً.

## ملاحظات تشغيلية

- رفع صور المنتجات والشعارات يستخدم R2، وليس قرص Worker المؤقت.
- إشعارات البريد وواتساب وتيليجرام التي تعتمد على Thread متوقفة في Workers حالياً؛ نحتاج لاحقاً نقلها إلى Queue أو خدمة إرسال مناسبة.
- `database/schema.sql` الموجود في المشروع هو مخطط قديم مختلف عن نماذج SQLAlchemy الحالية. لا تستورده على قاعدة TiDB الحالية ولا تشغّل تهيئة تلقائية قبل فحص الجداول.
- Hyperdrive مع Workers Python يستخدم PyMySQL المتزامن؛ لذلك يتم تسلسل طلبات API داخل كل Worker isolate لتفادي تداخل عمليات الاتصال.

## ربط GitHub بالنشر التلقائي (Workers Builds)

بعد إنشاء Worker باسم `hadiyati-api`:
1. افتح Worker ثم **Settings → Builds → Connect**، واربط مستودع `khalidelsadig10-sketch/hadiyati-market`.
2. اختر الفرع `master` والجذر `/` (جذر المستودع).
3. اترك **Build command** فارغاً، وضع **Deploy command**:
   `uv run pywrangler deploy`.
4. احفظ الإعدادات. اسم Worker يجب أن يطابق `hadiyati-api` الموجود في `wrangler.jsonc`.

Workers Builds يجهّز بيئة البناء وبها `uv`، وPywrangler هو أمر النشر الرسمي لمشاريع Python Workers.
