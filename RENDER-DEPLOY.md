# نشر Backend هَديّتي على Render مع TiDB Cloud

## لماذا Render بدلاً من Cloudflare Hyperdrive؟
قاعدة TiDB Cloud Starter ترسل رسالة MySQL AuthSwitchRequest أثناء المصادقة، ورسالة البروتوكول هذه غير مدعومة في Hyperdrive حالياً. لا تغيّر كلمة مرور TiDB لمحاولة علاج ذلك. استخدم اتصال MySQL المباشر من خادم Python طويل التشغيل، مع TLS.

## إعداد Render

1. افتح https://dashboard.render.com وسجّل الدخول.
2. اضغط **New + → Web Service**.
3. اختر **Build and deploy from a Git repository** واربط GitHub إذا طُلب منك.
4. اختر المستودع `khalidelsadig10-sketch/hadiyati-market` والفرع `master`.
5. اضبط:
   - **Name:** `hadiyati-api`
   - **Region:** Frankfurt (الأقرب إلى TiDB Frankfurt)
   - **Branch:** `master`
   - **Root Directory:** `backend`
   - **Runtime:** Python 3
   - **Build Command:** `pip install -r requirements.txt`
   - **Start Command:** `uvicorn main:app --host 0.0.0.0 --port $PORT`
   - **Instance Type:** Free (للاختبار الأولي)
6. في **Environment** أضف القيم:
   - `DATABASE_URL`: رابط MySQL من TiDB بصيغة `mysql+pymysql://USER:PASSWORD@HOST:PORT/test`؛ استخدم host/port/user من TiDB. لا تضع الرابط في GitHub.
   - `DB_SSL`: `true`
   - `AUTO_INIT_DB`: `false` مؤقتاً لحماية الجداول الموجودة.
   - `SECRET_KEY`: قيمة طويلة عشوائية.
   - `SUPERADMIN_EMAIL`: بريد مدير المنصة الذي تريد استخدامه.
   - `SUPERADMIN_PASSWORD`: كلمة مرور قوية تختارها.
   - `ALLOWED_ORIGINS`: `https://hadiyati-market.pages.dev`
   - `SUPERADMIN_PHONE`: رقمك الدولي (اختياري).
7. أنشئ الخدمة وانتظر نتيجة النشر.

## السماح بالاتصال من Render في TiDB

TiDB Cloud Starter يتطلب وجود عنوان المصدر ضمن قواعد IP المسموح بها. بعد نشر الخدمة، افتح تفاصيل الخدمة في Render ثم **Connect → Outbound** وانسخ نطاقات IP الخاصة بالمنطقة. أضف هذه النطاقات إلى **TiDB → Settings → Networking / IP Access List**. نطاقات Render المشتركة قد تتغير دورياً، لذلك راجعها عند انقطاع الاتصال.

لا تضبط قاعدة TiDB على `0.0.0.0/0` لمجرد تجاوز المشكلة. حافظ على كلمة مرور قوية وTLS.

## قبل تفعيل الجداول

المتغير `AUTO_INIT_DB` مضبوط على `false` عمداً. بعد أول نشر، نفحص قاعدة البيانات في TiDB SQL Editor لنعرف هل تحتوي على جداول المشروع وما إذا كان مخططها يطابق نماذج المشروع. لا تغيّر إلى `true` ولا تستورد `database/schema.sql` قبل الفحص؛ ملف SQL القديم مختلف عن نماذج SQLAlchemy الحالية.

عندما تكون القاعدة فارغة بالكامل وبعد تأكيد ذلك، يمكن تفعيل `AUTO_INIT_DB=true` مرة واحدة ليُنشئ التطبيق الجداول ويضيف بيانات بداية، مع ضبط كلمة مرور مدير المنصة مسبقاً.

## ربط الواجهة بعد النشر

بعد ظهور رابط Render مثل `https://hadiyati-api.onrender.com`، نغيّر `frontend/config.js` إلى رابط API الحقيقي ثم نرفع التعديل إلى GitHub ليعيد Cloudflare Pages نشر الواجهة.

## حدود الخطة المجانية

خدمة Render المجانية مناسبة للاختبار: تنام بعد 15 دقيقة من عدم النشاط وقد تستغرق قرابة دقيقة للاستيقاظ، كما يمكن إعادة تشغيلها. لا تعتبرها استضافة إنتاجية مضمونة. ملفات الرفع المحلية ليست تخزيناً دائماً؛ ينبغي إكمال ربط Cloudflare R2 قبل الاعتماد على رفع الصور في الاستخدام الفعلي.
