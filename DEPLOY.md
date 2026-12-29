# دليل نشر منصة هَديّتي – Hadiyati Market على الإنترنت

المشروع جاهز للنشر مباشرة! لأن النشر يتطلب حسابك الشخصي على **GitHub** والاستضافة، اتبع هذه الخطوات البسيطة:

---

## الخطوة 1: رفع المشروع على GitHub
1. أنشئ مستودعاً جديداً (Private أو Public) على [github.com/new](https://github.com/new) باسم `hadiyati-market`.
2. شغّل الأوامر التالية داخل `E:\Holla`:
   ```powershell
   git remote add origin https://github.com/YOUR_USERNAME/hadiyati-market.git
   git push -u origin master
   ```
   *(ملاحظة: ملف `backend/.env` وقاعدة البيانات المحلية محميان داخل `.gitignore` ولن يُرفعا على GitHub.)*

---

## الخطوة 2: نشر الـ Backend + MySQL (على Railway أو Render)
- **الخيار الأسهل — Railway ([railway.app](https://railway.app)):**
  1. اضغط **New Project ← Add MySQL**.
  2. اضغط **New Service ← GitHub Repo ← اختر `hadiyati-market` ← Root Directory: `backend`**.
  3. أضف متغيرات البيئة (Variables):
     - `DATABASE_URL` *(بدّل `mysql://` إلى `mysql+pymysql://` من رابط MySQL الذي يعطيه Railway)*
     - `SECRET_KEY` *(نص عشوائي طويل)*
     - `ALLOWED_ORIGINS` *(رابط الواجهة بعد الخطوة 3، أو `*` مؤقتاً)*
     - `SUPERADMIN_EMAIL` = `khalidelsadig10@gmail.com`
     - `SUPERADMIN_PHONE` = `249964643294`
     - `SUPERADMIN_PASSWORD` = *(كلمة مرور قوية)*
     - `SMTP_HOST` = `smtp.gmail.com` · `SMTP_PORT` = `587` · `SMTP_USER` = `khalidelsadig10@gmail.com` · `SMTP_PASSWORD` = *(App Password)*
  4. انسخ رابط الـ Backend الذي يعطيك إياه Railway (مثل `https://hadiyati-api.up.railway.app`).

---

## الخطوة 3: نشر الواجهة Frontend (مجاناً على Netlify أو Vercel أو Cloudflare Pages)
1. عدّل السطر رقم 3 في **`frontend/config.js`** وضع رابط الـ Backend الحقيقي:
   ```js
   API_BASE: "https://hadiyati-api.up.railway.app",
   ```
2. احفظ وارفع التعديل على GitHub (`git add frontend/config.js && git commit -m "Set production API URL" && git push`).
3. اربط المستودع بـ **Netlify** أو **Vercel** أو **Cloudflare Pages** واختر:
   - **Publish / Output Directory:** `frontend`
   - **Build Command:** *(اتركه فارغاً)*
4. ستحصل فوراً على رابط HTTPS مجاني (ويمكنك ربط دومين خاص مثل `hadiyati.com`).

---

## الخطوة 4: تأمين نهائي بعد النشر
- عدّل `ALLOWED_ORIGINS` في الـ Backend إلى رابط الواجهة الفعلي فقط (مثل `https://hadiyati.netlify.app`).
- أنشئ `App Password` جديدة لـ Gmail عند الإطلاق، وغيّر الحسابات التجريبية (`admin@holagifts.com`, `staff@holagifts.com`).

---

## بديل: النشر على VPS باستخدام Docker
```bash
docker compose up -d --build
```
*(مع تمرير كلمات المرور عبر ملف `.env` في المجلد الرئيسي.)*
