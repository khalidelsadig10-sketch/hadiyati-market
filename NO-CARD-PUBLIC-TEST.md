# تشغيل هَديّتي برابط عام مجاني بدون بطاقة

هذا المسار يبقي الواجهة على Cloudflare Pages وقاعدة البيانات في TiDB Cloud Starter، بينما يعمل FastAPI على جهاز Windows عندك. Cloudflare Quick Tunnel ينشئ رابط HTTPS مؤقتاً إلى الجهاز.

## تنبيه مهم
هذا مسار اختبار/عرض فقط، وليس استضافة 24/7. الرابط يعمل فقط إذا كان الكمبيوتر شغالاً، والإنترنت متصلاً، ونافذة التشغيل مفتوحة. الرابط قد يتغير في كل تشغيل.

وثائق Cloudflare: https://developers.cloudflare.com/tunnel/get-started/quick-tunnels/

## 1. نزّل أحدث المشروع
نزّل ZIP من: https://github.com/khalidelsadig10-sketch/hadiyati-market/archive/refs/heads/master.zip
فك الضغط في مجلد جديد على Windows.

## 2. إعداد TiDB مرة واحدة
1. افتح مجلد backend.
2. انسخ الملف backend/.env.quick-tunnel.example إلى backend/.env.
3. افتح backend/.env في Notepad.
4. انسخ Host وPort وUsername من TiDB Cloud → Cluster → Connect → General.
5. اكتب قاعدة البيانات test فقط إذا تأكدت أنها قاعدة المشروع. لا تستخدم sys.
6. عدّل DATABASE_URL ليكون بالشكل التالي:

    mysql+pymysql://USERNAME:PASSWORD@HOST:PORT/test

7. اترك DB_SSL=true وAUTO_INIT_DB=false في أول تشغيل.
8. اكتب SECRET_KEY عشوائياً، وبريد مدير المنصة وكلمة مرور قوية.
9. احفظ الملف. ملف .env محلي ولا يتم رفعه إلى GitHub.

إذا احتوت كلمة المرور على رموز مثل @ أو # أو / أو :، يجب ترميزها URL-encoding داخل DATABASE_URL (مثلاً @ تصبح %40).

## 3. شغّل الرابط العام
من المجلد الرئيسي للمشروع افتح START_HADIYATI_PUBLIC.bat.
في أول مرة سينشئ بيئة Python، يثبت المتطلبات، وينزّل cloudflared من إصدار Cloudflare الرسمي، ثم يفحص TiDB ويشغّل الموقع وينشئ رابط trycloudflare.com.

احتفظ بالرابط وشاركه فقط مع من تثق بهم؛ أي شخص يملك الرابط يستطيع فتح الموقع. عمليات الإدارة تحتاج تسجيل دخول.

## 4. فحص قاعدة البيانات
افتح <public-url>/health وراجع:
- database_connected: true
- database_schema_ready: true

إذا كانت database_schema_ready تساوي false، لا تشغّل إنشاء الجداول. افتح TiDB SQL Editor ونفّذ قراءة فقط:

    SHOW TABLES;

أرسل أسماء الجداول فقط، بدون بيانات العملاء أو كلمات المرور، حتى نقرر الخطوة الآمنة.

إذا كانت قاعدة test فارغة تماماً وتريد إنشاء جداول التطبيق، يمكن تفعيل AUTO_INIT_DB=true مرة واحدة فقط بعد التأكد من خلوها. لا تستورد database/schema.sql القديم لأنه لا يطابق نماذج التطبيق الحالية.

## 5. الصور والأمان
رفع الصور يحفظها على جهازك داخل backend/uploads. لا تحذف المجلد. لا ترسل ملف .env أو كلمات المرور في المحادثة أو GitHub. لا تستخدم هذا كاستضافة إنتاجية دائمة.