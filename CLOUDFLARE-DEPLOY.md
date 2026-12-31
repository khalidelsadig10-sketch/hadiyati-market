# Cloudflare Workers مع TiDB Cloud Starter

**لا تستخدم Hyperdrive لهذا الاتصال حالياً.**

TiDB Cloud Starter يرسل رسالة MySQL `AuthSwitchRequest` أثناء تسجيل الدخول، وCloudflare Hyperdrive لا يدعم هذه الرسالة حالياً؛ لذلك يفشل إنشاء الاتصال حتى مع إدخال اسم المستخدم وكلمة المرور الصحيحين.

للمشروع الحالي، الـ Backend مكتوب بـ Python/FastAPI ويستخدم SQLAlchemy وPyMySQL. استخدم اتصال MySQL المباشر المشفّر بـ TLS من استضافة Python طويلة التشغيل، واتبع الدليل:
[RENDER-DEPLOY.md](./RENDER-DEPLOY.md)

يمكن إبقاء الواجهة الأمامية منشورة على Cloudflare Pages:
https://hadiyati-market.pages.dev

لا تحذف أو تعِد إنشاء قاعدة TiDB ولا تغيّر كلمة مرورها لعلاج هذا الخطأ.
