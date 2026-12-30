"""Notification helpers for Hadiyati Market.

Supports three optional, zero-cost channels configured via backend/.env:
1. Gmail / SMTP email (`SMTP_USER`, `SMTP_PASSWORD`, optional `SMTP_HOST`, `SMTP_PORT`)
2. CallMeBot free personal WhatsApp alert (`CALLMEBOT_PHONE`, `CALLMEBOT_APIKEY`)
3. Telegram Bot instant alert (`TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID`)

All calls run defensively so missing credentials or network errors never break API requests.
"""
import os
import smtplib
import threading
import urllib.parse
import urllib.request
from email.message import EmailMessage


def _send_email_sync(to_email: str, subject: str, body: str) -> bool:
    host = os.getenv("SMTP_HOST", "smtp.gmail.com").strip()
    port = int(os.getenv("SMTP_PORT", "587").strip() or "587")
    user = os.getenv("SMTP_USER", "").strip()
    password = os.getenv("SMTP_PASSWORD", "").replace(" ", "").strip()
    if not (user and password and to_email):
        return False
    msg = EmailMessage()
    msg["From"] = f"Hadiyati Market <{user}>"
    msg["To"] = to_email
    msg["Subject"] = subject
    msg.set_content(body)
    with smtplib.SMTP(host, port, timeout=12) as server:
        server.starttls()
        server.login(user, password)
        server.send_message(msg)
    return True


def _send_callmebot_whatsapp_sync(message: str) -> bool:
    phone = os.getenv("CALLMEBOT_PHONE", "").strip()
    apikey = os.getenv("CALLMEBOT_APIKEY", "").strip()
    if not (phone and apikey):
        return False
    encoded = urllib.parse.quote(message)
    url = f"https://api.callmebot.com/whatsapp.php?phone={phone}&text={encoded}&apikey={apikey}"
    with urllib.request.urlopen(url, timeout=12) as resp:
        return 200 <= resp.status < 300


def _send_telegram_sync(message: str) -> bool:
    token = os.getenv("TELEGRAM_BOT_TOKEN", "").strip()
    chat_id = os.getenv("TELEGRAM_CHAT_ID", "").strip()
    if not (token and chat_id):
        return False
    url = f"https://api.telegram.org/bot{token}/sendMessage"
    data = urllib.parse.urlencode({"chat_id": chat_id, "text": message}).encode("utf-8")
    req = urllib.request.Request(url, data=data, method="POST")
    with urllib.request.urlopen(req, timeout=12) as resp:
        return 200 <= resp.status < 300


def _run_async(fn, *args):
    # Cloudflare Workers do not support detached Python background threads.
    # Notification delivery is intentionally skipped there until a Queue-based
    # implementation is configured. Local/server deployments keep the old path.
    if os.getenv("CLOUDFLARE_WORKERS", "").strip() == "1":
        print(f"[notifications] {fn.__name__} skipped on Cloudflare Workers")
        return

    def _wrapper():
        try:
            fn(*args)
        except Exception as err:
            print(f"[notifications] {fn.__name__} skipped/failed: {err}")

    threading.Thread(target=_wrapper, daemon=True).start()


def notify_superadmin_new_store(
    store_name: str,
    category: str,
    city: str,
    owner_name: str,
    owner_email: str,
    whatsapp_number: str,
):
    sa_email = os.getenv("SUPERADMIN_EMAIL", "khalidelsadig10@gmail.com").strip()
    subject = f"🏪 طلب إضافة متجر جديد: {store_name}"
    body = (
        f"مرحباً مدير منصة هَديّتي،\n\n"
        f"تم استلام طلب إضافة متجر جديد بانتظار موافقتك:\n"
        f"• اسم المتجر: {store_name}\n"
        f"• التصنيف: {category}\n"
        f"• المدينة: {city}\n"
        f"• صاحب المتجر: {owner_name}\n"
        f"• البريد الإلكتروني: {owner_email}\n"
        f"• رقم الواتساب: {whatsapp_number or '-'}\n\n"
        f"افتح لوحة إدارة المنصة للموافقة أو الرفض."
    )
    _run_async(_send_email_sync, sa_email, subject, body)
    _run_async(_send_callmebot_whatsapp_sync, body)
    _run_async(_send_telegram_sync, body)


def notify_owner_store_status(owner_email: str, store_name: str, status: str):
    if status == "approved":
        subject = f"✅ تمت الموافقة على متجرك: {store_name}"
        body = (
            f"مبروك! 🎉\n\n"
            f"تمت الموافقة وتفعيل متجرك \"{store_name}\" في منصة هَديّتي – Hadiyati Market.\n"
            f"يمكنك الآن تسجيل الدخول ببريدك الإلكتروني لإضافة منتجاتك واستقبال الطلبات مباشرة."
        )
    elif status == "rejected":
        subject = f"بخصوص طلب إضافة متجرك: {store_name}"
        body = (
            f"مرحباً،\n\n"
            f"نأسف لإبلاغك أنه لم تتم الموافقة على طلب متجرك \"{store_name}\" في منصة هَديّتي حالياً.\n"
            f"يمكنك التواصل مع مدير المنصة لمزيد من التفاصيل."
        )
    else:
        return
    _run_async(_send_email_sync, owner_email, subject, body)


def notify_store_owner_new_order(
    owner_email: str,
    store_name: str,
    order_number: str,
    customer_name: str,
    customer_phone: str,
    fulfillment_type: str,
    total_amount: float,
):
    if not owner_email:
        return
    method_label = "توصيل إلى العنوان" if fulfillment_type == "delivery" else "استلام من المتجر"
    subject = f"🔔 طلب جديد ({order_number}) في متجر {store_name}"
    body = (
        f"مرحباً،\n\n"
        f"وصل طلب جديد لمتجرك \"{store_name}\" عبر منصة هَديّتي:\n"
        f"• رقم الطلب: {order_number}\n"
        f"• العميل: {customer_name}\n"
        f"• رقم الهاتف: {customer_phone}\n"
        f"• طريقة الاستلام: {method_label}\n"
        f"• الإجمالي: {total_amount:,.0f} ج.س\n\n"
        f"افتح لوحة تحكم متجرك لتأكيد الطلب وتجهيزه."
    )
    _run_async(_send_email_sync, owner_email, subject, body)
