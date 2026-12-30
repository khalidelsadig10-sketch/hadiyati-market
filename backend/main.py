from collections import defaultdict
import json
import base64
import os
import random
import time
import uuid
from typing import List, Optional

from fastapi import Depends, FastAPI, HTTPException, Query, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from sqlalchemy.orm import Session

import auth
import models
import notifications
import schemas
from database import Base, SessionLocal, engine, get_db

DELIVERY_FEE = 1500.0
GIFT_WRAP_FEE = 1000.0
UPLOADS_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "uploads")
IS_CLOUDFLARE_WORKERS = os.getenv("CLOUDFLARE_WORKERS", "").strip() == "1"
if not IS_CLOUDFLARE_WORKERS:
    os.makedirs(UPLOADS_DIR, exist_ok=True)
ALLOWED_IMAGE_EXTS = {".png", ".jpg", ".jpeg", ".webp", ".gif", ".svg"}

app = FastAPI(
    title="Hadiyati Market API",
    description="Backend API لمنصة هَديّتي",
    version="1.0.0",
)
if not IS_CLOUDFLARE_WORKERS:
    app.mount("/uploads", StaticFiles(directory=UPLOADS_DIR), name="uploads")


async def save_uploaded_image(filename: str, raw_bytes: bytes):
    """Persist images in R2 on Workers, or on disk for local development."""
    bucket = getattr(app.state, "r2_bucket", None)
    if bucket is not None:
        await bucket.put(filename, raw_bytes)
        return
    if IS_CLOUDFLARE_WORKERS:
        raise HTTPException(status_code=503, detail="تخزين الصور غير مُعدّ على الخادم")
    with open(os.path.join(UPLOADS_DIR, filename), "wb") as image_file:
        image_file.write(raw_bytes)

# Simple in-memory rate limiter for auth & store request endpoints
_RATE_BUCKETS = defaultdict(list)


def check_rate_limit(request: Request, bucket: str, max_requests: int = 12, window_seconds: int = 60):
    ip = request.client.host if request.client else "unknown"
    key = f"{bucket}:{ip}"
    now = time.time()
    recent = [t for t in _RATE_BUCKETS[key] if now - t < window_seconds]
    if len(recent) >= max_requests:
        raise HTTPException(status_code=429, detail="محاولات كثيرة جداً، يرجى الانتظار دقيقة والمحاولة مرة أخرى")
    recent.append(now)
    _RATE_BUCKETS[key] = recent


@app.middleware("http")
async def add_security_headers(request: Request, call_next):
    response = await call_next(request)
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-Frame-Options"] = "DENY"
    response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
    return response

origins = os.getenv("ALLOWED_ORIGINS", "*").split(",")
app.add_middleware(
    CORSMiddleware,
    allow_origins=[o.strip() for o in origins] if origins != ["*"] else ["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def seed_database():
    db = SessionLocal()
    try:
        # Ensure Super Admin exists (configured via .env)
        sa_email = os.getenv("SUPERADMIN_EMAIL", "khalidelsadig10@gmail.com").strip().lower()
        sa_password = os.getenv("SUPERADMIN_PASSWORD", "super123")
        sa_phone = os.getenv("SUPERADMIN_PHONE", "249964643294").strip()
        sa_user = db.query(models.User).filter(models.User.email == sa_email).first()
        if not sa_user:
            db.add(
                models.User(
                    full_name="مدير منصة هَديّتي",
                    email=sa_email,
                    phone=sa_phone,
                    password_hash=auth.hash_password(sa_password),
                    role="super_admin",
                    is_active=True,
                )
            )
            db.commit()
        elif sa_user.role != "super_admin":
            sa_user.role = "super_admin"
            db.commit()

        # Ensure default approved store (Hola Gifts) exists
        default_store = db.query(models.Store).filter(models.Store.slug == "hola-gifts").first()
        if not default_store:
            default_store = models.Store(
                name="Hola Gifts – هولا للهدايا",
                slug="hola-gifts",
                description="أول متجر في منصة هَديّتي — بوكسات هدايا، ورود، عطور وشوكولاتة.",
                category="هدايا ومنوعات",
                city="الخرطوم",
                whatsapp_number="249000000000",
                logo_emoji="🎁",
                status="approved",
            )
            db.add(default_store)
            db.commit()
            db.refresh(default_store)

        if db.query(models.User).filter(models.User.email == "admin@holagifts.com").count() == 0:
            admin_user = models.User(
                store_id=default_store.id,
                full_name="مدير متجر هولا",
                email="admin@holagifts.com",
                phone="0912345678",
                password_hash=auth.hash_password("admin123"),
                role="admin",
            )
            staff_user = models.User(
                store_id=default_store.id,
                full_name="موظف الطلبات",
                email="staff@holagifts.com",
                phone="0912000000",
                password_hash=auth.hash_password("staff123"),
                role="staff",
            )
            db.add_all([admin_user, staff_user])
            db.commit()
            db.refresh(admin_user)
            default_store.owner_user_id = admin_user.id
            db.commit()
        else:
            # Backfill store_id on legacy seeded admin/staff if missing
            for email in ("admin@holagifts.com", "staff@holagifts.com"):
                u = db.query(models.User).filter(models.User.email == email).first()
                if u and u.store_id is None:
                    u.store_id = default_store.id
            db.commit()

        if db.query(models.DeliveryZone).count() == 0:
            db.add_all(
                [
                    models.DeliveryZone(name="الخرطوم - وسط", fee=1500),
                    models.DeliveryZone(name="الرياض / المنشية", fee=2000),
                    models.DeliveryZone(name="الصحافة / المعمورة", fee=2500),
                    models.DeliveryZone(name="بحري", fee=3000),
                    models.DeliveryZone(name="أم درمان", fee=3500),
                ]
            )
            db.commit()

        if db.query(models.GiftWrapOption).count() == 0:
            db.add_all(
                [
                    models.GiftWrapOption(name="بدون تغليف", fee=0),
                    models.GiftWrapOption(name="تغليف سلوفان شفاف وشريطة", fee=500),
                    models.GiftWrapOption(name="تغليف وردي فاخر", fee=1000),
                    models.GiftWrapOption(name="تغليف أزرق ملكي", fee=1000),
                    models.GiftWrapOption(name="تغليف كرافت كلاسيكي", fee=1200),
                    models.GiftWrapOption(name="تغليف ذهبي فاخر", fee=1500),
                    models.GiftWrapOption(name="بوكس مخملي مع شريطة ساتان", fee=2500),
                ]
            )
            db.commit()

        if db.query(models.Category).count() == 0:
            categories = [
                models.Category(name_ar="بوكسات الهدايا", name_en="Gift Boxes", slug="gift-boxes", icon="🎁", sort_order=1),
                models.Category(name_ar="الورود والباقات", name_en="Flowers", slug="flowers", icon="🌹", sort_order=2),
                models.Category(name_ar="العطور", name_en="Perfumes", slug="perfumes", icon="✨", sort_order=3),
                models.Category(name_ar="الشوكولاتة", name_en="Chocolates", slug="chocolates", icon="🍫", sort_order=4),
                models.Category(name_ar="إكسسوارات وهدايا", name_en="Accessories", slug="accessories", icon="🎀", sort_order=5),
            ]
            db.add_all(categories)
            db.commit()

        if db.query(models.Product).count() == 0:
            cats = {c.slug: c.id for c in db.query(models.Category).all()}
            products = [
                models.Product(
                    store_id=default_store.id,
                    category_id=cats.get("gift-boxes"),
                    name="بوكس السعادة الملكي",
                    description="بوكس هدايا فاخر يضم عطر ناعم، شوكولاتة بلجيكية، وبطاقة إهداء مكتوبة بعناية.",
                    price=14500, old_price=17000, stock_qty=12, image_emoji="🎁",
                    badge="الأكثر مبيعاً", accent="pink", is_featured=True,
                ),
                models.Product(
                    store_id=default_store.id,
                    category_id=cats.get("flowers"),
                    name="باقة الورد الوردي الفاخرة",
                    description="تنسيق أنيق من الورد الجوري الوردي مع تغليف حريري وشريط ستان أزرق.",
                    price=9500, stock_qty=18, image_emoji="💐",
                    badge="توصيل سريع", accent="blue", is_featured=True,
                ),
                models.Product(
                    store_id=default_store.id,
                    category_id=cats.get("perfumes"),
                    name="طقم عطر هولا سيجنتشر",
                    description="عطر زهري فاخر يدوم طويلاً داخل علبة إهداء أنيقة مناسبة لكل المناسبات.",
                    price=18500, old_price=21000, stock_qty=7, image_emoji="🧴",
                    badge="خصم خاص", accent="dark", is_featured=True,
                ),
                models.Product(
                    store_id=default_store.id,
                    category_id=cats.get("chocolates"),
                    name="صندوق الشوكولاتة البلجيكية",
                    description="تشكيلة مميزة من 24 قطعة شوكولاتة فاخرة بنكهات البندق والكراميل.",
                    price=8200, stock_qty=25, image_emoji="🍫",
                    accent="pink", is_featured=False,
                ),
                models.Product(
                    store_id=default_store.id,
                    category_id=cats.get("gift-boxes"),
                    name="بوكس عيد الميلاد المميز",
                    description="هدية متكاملة لأعياد الميلاد مع بالون هيليوم، مج حراري، وشوكولاتة.",
                    price=12000, old_price=13800, stock_qty=10, image_emoji="🎂",
                    badge="جديد", accent="blue", is_featured=True,
                ),
                models.Product(
                    store_id=default_store.id,
                    category_id=cats.get("accessories"),
                    name="طقم ساعة وإسوارة هدايا",
                    description="طقم إكسسوارات أنيق بتصميم عصري داخل علبة مخملية جاهزة للإهداء.",
                    price=16500, stock_qty=4, image_emoji="⌚",
                    badge="كمية محدودة", accent="dark", is_featured=False,
                ),
            ]
            db.add_all(products)
            db.commit()
        else:
            db.query(models.Product).filter(models.Product.store_id == None).update(
                {models.Product.store_id: default_store.id}, synchronize_session=False
            )
            db.commit()
    finally:
        db.close()


def _schema_check():
    from sqlalchemy import inspect

    inspector = inspect(engine)
    existing_tables = set(inspector.get_table_names())
    missing_tables = sorted(set(Base.metadata.tables.keys()) - existing_tables)
    incompatible = []

    for table_name, model_table in Base.metadata.tables.items():
        if table_name not in existing_tables:
            continue
        existing_columns = {
            column["name"] for column in inspector.get_columns(table_name)
        }
        missing_columns = sorted(
            {column.name for column in model_table.columns} - existing_columns
        )
        if missing_columns:
            incompatible.append(f"{table_name}: {', '.join(missing_columns)}")

        # The legacy SQL schema uses an ENUM that does not include super_admin.
        if table_name == "users":
            role_column = next(
                (column for column in inspector.get_columns(table_name)
                 if column["name"] == "role"),
                None,
            )
            if role_column and "enum" in str(role_column["type"]).lower():
                role_type = str(role_column["type"]).lower()
                if "super_admin" not in role_type:
                    incompatible.append("users.role: enum does not allow super_admin")

    return missing_tables, incompatible


@app.on_event("startup")
def on_startup():
    auto_init = os.getenv("AUTO_INIT_DB", "true").strip().lower() in ("1", "true", "yes")
    attempts = 1 if IS_CLOUDFLARE_WORKERS else 15
    last_err = None

    for attempt in range(1, attempts + 1):
        try:
            from sqlalchemy import text

            with engine.connect() as connection:
                connection.execute(text("SELECT 1"))

            missing_tables, incompatible = _schema_check()
            if incompatible and auto_init:
                raise RuntimeError(
                    "Existing database schema is incompatible with this app; "
                    "no automatic changes were made: " + "; ".join(incompatible)
                )

            if auto_init:
                if IS_CLOUDFLARE_WORKERS and not os.getenv("SUPERADMIN_PASSWORD"):
                    raise RuntimeError(
                        "Set the SUPERADMIN_PASSWORD Worker secret before enabling AUTO_INIT_DB."
                    )
                Base.metadata.create_all(bind=engine)
                seed_database()
                missing_tables, incompatible = _schema_check()

            app.state.database_connected = True
            app.state.database_schema_ready = not missing_tables and not incompatible
            return
        except Exception as err:
            last_err = err
            print(f"[startup] Database initialization/check failed: {err}")
            if attempt < attempts:
                time.sleep(1.5)

    raise last_err


@app.get("/")
@app.get("/health")
def root():
    return {
        "service": "Hadiyati Market API",
        "status": "ok",
        "database_connected": bool(getattr(app.state, "database_connected", False)),
        "database_schema_ready": bool(getattr(app.state, "database_schema_ready", False)),
        "docs": "/docs",
    }


# ==================== AUTH ====================
@app.post("/api/auth/register", response_model=schemas.TokenOut, status_code=201)
def register_user(payload: schemas.UserRegister, request: Request, db: Session = Depends(get_db)):
    check_rate_limit(request, "register", max_requests=10, window_seconds=60)
    email = payload.email.strip().lower()
    if db.query(models.User).filter(models.User.email == email).first():
        raise HTTPException(status_code=400, detail="البريد الإلكتروني مسجل مسبقاً")
    user = models.User(
        full_name=payload.full_name.strip(),
        email=email,
        phone=payload.phone.strip() if payload.phone else None,
        password_hash=auth.hash_password(payload.password),
        role="customer",
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    token = auth.create_access_token(user.id, user.role, user.email)
    return schemas.TokenOut(access_token=token, user=user)


@app.post("/api/auth/login", response_model=schemas.TokenOut)
def login_user(payload: schemas.UserLogin, request: Request, db: Session = Depends(get_db)):
    check_rate_limit(request, "login", max_requests=12, window_seconds=60)
    email = payload.email.strip().lower()
    user = db.query(models.User).filter(models.User.email == email, models.User.is_active == True).first()
    if not user or not auth.verify_password(payload.password, user.password_hash):
        raise HTTPException(status_code=401, detail="البريد الإلكتروني أو كلمة المرور غير صحيحة")
    token = auth.create_access_token(user.id, user.role, user.email)
    return schemas.TokenOut(access_token=token, user=user)


@app.post("/api/auth/forgot-password")
def forgot_password(payload: dict, request: Request, db: Session = Depends(get_db)):
    check_rate_limit(request, "forgot", max_requests=5, window_seconds=60)
    email = str(payload.get("email", "")).strip().lower()
    if not email:
        raise HTTPException(status_code=400, detail="يرجى إدخال البريد الإلكتروني")
    # Return generic success message to avoid leaking registered accounts
    return {
        "sent": True,
        "message": "إذا كان البريد مسجلاً لدينا، فسيتم إرسال تعليمات إعادة تعيين كلمة المرور أو يمكنك التواصل مع مدير المنصة.",
    }


@app.get("/api/auth/me", response_model=schemas.UserOut)
def get_me(user: models.User = Depends(auth.get_current_user)):
    return user


@app.post("/api/auth/change-password")
def change_password(
    payload: schemas.ChangePasswordPayload,
    db: Session = Depends(get_db),
    user: models.User = Depends(auth.get_current_user),
):
    if not auth.verify_password(payload.current_password, user.password_hash):
        raise HTTPException(status_code=400, detail="كلمة المرور الحالية غير صحيحة")
    user.password_hash = auth.hash_password(payload.new_password)
    db.commit()
    return {"updated": True}


@app.get("/api/my-orders", response_model=List[schemas.OrderOut])
def my_orders(user: models.User = Depends(auth.get_current_user), db: Session = Depends(get_db)):
    return (
        db.query(models.Order)
        .filter(models.Order.user_id == user.id)
        .order_by(models.Order.created_at.desc())
        .all()
    )


# ==================== STAFF MANAGEMENT ====================
@app.get("/api/staff", response_model=List[schemas.UserOut])
def list_staff(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.require_roles("admin", "super_admin")),
):
    q = db.query(models.User).filter(models.User.role == "staff")
    if current_user.role == "admin" and current_user.store_id:
        q = q.filter(models.User.store_id == current_user.store_id)
    return q.order_by(models.User.created_at.desc()).all()


@app.post("/api/staff", response_model=schemas.UserOut, status_code=201)
def create_staff(
    payload: schemas.StaffCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.require_roles("admin", "super_admin")),
):
    email = payload.email.strip().lower()
    if db.query(models.User).filter(models.User.email == email).first():
        raise HTTPException(status_code=400, detail="البريد الإلكتروني مسجل مسبقاً")
    allowed = {"orders", "products", "settings", "reports"}
    clean_perms = [p for p in payload.permissions if p in allowed] or ["orders"]
    staff = models.User(
        store_id=current_user.store_id or 1,
        full_name=payload.full_name.strip(),
        email=email,
        phone=payload.phone.strip() if payload.phone else None,
        password_hash=auth.hash_password(payload.password),
        role="staff",
        permissions_json=json.dumps(clean_perms),
        is_active=True,
    )
    db.add(staff)
    db.commit()
    db.refresh(staff)
    return staff


@app.patch("/api/staff/{user_id}/permissions", response_model=schemas.UserOut)
def update_staff_permissions(
    user_id: int,
    payload: schemas.StaffPermissionsUpdate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.require_roles("admin", "super_admin")),
):
    staff = db.query(models.User).filter(models.User.id == user_id, models.User.role == "staff").first()
    if not staff:
        raise HTTPException(status_code=404, detail="الموظف غير موجود")
    if current_user.role == "admin" and current_user.store_id and staff.store_id != current_user.store_id:
        raise HTTPException(status_code=403, detail="لا يمكنك تعديل موظف يخص متجراً آخر")
    allowed = {"orders", "products", "settings", "reports"}
    clean_perms = [p for p in payload.permissions if p in allowed] or ["orders"]
    staff.permissions_json = json.dumps(clean_perms)
    db.commit()
    db.refresh(staff)
    return staff


@app.delete("/api/staff/{user_id}")
def delete_staff(
    user_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.require_roles("admin", "super_admin")),
):
    staff = db.query(models.User).filter(models.User.id == user_id, models.User.role == "staff").first()
    if not staff:
        raise HTTPException(status_code=404, detail="الموظف غير موجود")
    if current_user.role == "admin" and current_user.store_id and staff.store_id != current_user.store_id:
        raise HTTPException(status_code=403, detail="لا يمكنك حذف موظف يخص متجراً آخر")
    db.delete(staff)
    db.commit()
    return {"deleted": True, "id": user_id}


@app.get("/api/categories", response_model=List[schemas.CategoryOut])
def list_categories(db: Session = Depends(get_db)):
    return db.query(models.Category).order_by(models.Category.sort_order.asc()).all()


# ==================== STORES (MULTI-VENDOR MARKETPLACE) ====================
@app.get("/api/stores", response_model=List[schemas.StoreOut])
def list_approved_stores(db: Session = Depends(get_db)):
    return (
        db.query(models.Store)
        .filter(models.Store.status == "approved")
        .order_by(models.Store.id.asc())
        .all()
    )


@app.get("/api/admin/stores", response_model=List[schemas.StoreOut])
def list_all_stores(
    db: Session = Depends(get_db),
    _: models.User = Depends(auth.require_roles("super_admin")),
):
    return db.query(models.Store).order_by(models.Store.created_at.desc()).all()


@app.get("/api/admin/stores/overview")
def stores_overview(
    db: Session = Depends(get_db),
    _: models.User = Depends(auth.require_roles("super_admin")),
):
    stores = db.query(models.Store).order_by(models.Store.created_at.desc()).all()
    items = []
    total_orders = 0
    total_completed = 0
    total_revenue = 0.0
    total_products = 0

    for s in stores:
        owner = db.query(models.User).filter(models.User.id == s.owner_user_id).first() if s.owner_user_id else None
        prods_count = db.query(models.Product).filter(models.Product.store_id == s.id).count()
        ords = db.query(models.Order).filter(models.Order.store_id == s.id).all()
        ords_count = len(ords)
        completed_count = sum(1 for o in ords if o.status in ("delivered", "picked_up"))
        revenue = sum(float(o.total_amount or 0) for o in ords if o.status != "cancelled")

        total_products += prods_count
        total_orders += ords_count
        total_completed += completed_count
        total_revenue += revenue

        items.append(
            {
                "id": s.id,
                "name": s.name,
                "slug": s.slug,
                "description": s.description or "",
                "category": s.category or "هدايا ومنوعات",
                "city": s.city or "",
                "whatsapp_number": s.whatsapp_number,
                "logo_url": s.logo_url,
                "logo_emoji": s.logo_emoji or "🏪",
                "status": s.status,
                "created_at": s.created_at.isoformat() if s.created_at else None,
                "owner_name": owner.full_name if owner else "غير محدد",
                "owner_email": owner.email if owner else "-",
                "products_count": prods_count,
                "orders_count": ords_count,
                "completed_orders_count": completed_count,
                "revenue": revenue,
            }
        )

    return {
        "summary": {
            "total_stores": len(stores),
            "approved_stores": sum(1 for s in stores if s.status == "approved"),
            "pending_stores": sum(1 for s in stores if s.status == "pending"),
            "rejected_stores": sum(1 for s in stores if s.status == "rejected"),
            "total_products": total_products,
            "total_orders": total_orders,
            "total_completed_orders": total_completed,
            "total_revenue": total_revenue,
        },
        "stores": items,
    }


@app.post("/api/stores/upload-logo")
async def upload_store_logo(payload: schemas.ImageUploadPayload, request: Request):
    check_rate_limit(request, "upload_logo", max_requests=10, window_seconds=60)
    ext = os.path.splitext(payload.filename or "")[1].lower()
    if ext not in ALLOWED_IMAGE_EXTS:
        ext = ".png"
    if "," not in payload.data_url:
        raise HTTPException(status_code=400, detail="صيغة الصورة غير صالحة")
    _, b64_data = payload.data_url.split(",", 1)
    try:
        raw_bytes = base64.b64decode(b64_data)
    except Exception:
        raise HTTPException(status_code=400, detail="تعذر قراءة بيانات الصورة")
    if len(raw_bytes) > 5 * 1024 * 1024:
        raise HTTPException(status_code=400, detail="حجم الشعار يجب أن لا يتجاوز 5 ميجابايت")
    filename = f"logo_{uuid.uuid4().hex}{ext}"
    await save_uploaded_image(filename, raw_bytes)
    return {"logo_url": f"/uploads/{filename}"}


@app.post("/api/stores/request", response_model=schemas.StoreOut, status_code=201)
def request_new_store(payload: schemas.StoreRequestCreate, request: Request, db: Session = Depends(get_db)):
    check_rate_limit(request, "store_request", max_requests=5, window_seconds=60)
    email = payload.owner_email.strip().lower()
    if db.query(models.User).filter(models.User.email == email).first():
        raise HTTPException(status_code=400, detail="البريد الإلكتروني مسجل مسبقاً")

    base_slug = "".join(c if c.isalnum() else "-" for c in payload.store_name.strip().lower()).strip("-") or "store"
    slug = f"{base_slug}-{random.randint(100, 999)}"

    store = models.Store(
        name=payload.store_name.strip(),
        slug=slug,
        description=payload.description.strip(),
        category=payload.category.strip(),
        city=payload.city.strip(),
        whatsapp_number=payload.whatsapp_number.strip() if payload.whatsapp_number else None,
        logo_url=payload.logo_url,
        logo_emoji=payload.logo_emoji.strip() or "🏪",
        status="pending",
    )
    db.add(store)
    db.commit()
    db.refresh(store)

    owner = models.User(
        store_id=store.id,
        full_name=payload.owner_name.strip(),
        email=email,
        phone=payload.whatsapp_number.strip() if payload.whatsapp_number else None,
        password_hash=auth.hash_password(payload.owner_password),
        role="admin",
        is_active=True,
    )
    db.add(owner)
    db.commit()
    db.refresh(owner)

    store.owner_user_id = owner.id
    db.commit()
    db.refresh(store)
    notifications.notify_superadmin_new_store(
        store_name=store.name,
        category=store.category or "",
        city=store.city or "",
        owner_name=owner.full_name,
        owner_email=owner.email,
        whatsapp_number=store.whatsapp_number or "",
    )
    return store


@app.patch("/api/stores/{store_id}/status", response_model=schemas.StoreOut)
def update_store_status(
    store_id: int,
    payload: schemas.StoreStatusUpdate,
    db: Session = Depends(get_db),
    _: models.User = Depends(auth.require_roles("super_admin")),
):
    store = db.query(models.Store).filter(models.Store.id == store_id).first()
    if not store:
        raise HTTPException(status_code=404, detail="المتجر غير موجود")
    store.status = payload.status
    db.commit()
    db.refresh(store)
    if store.owner_user_id:
        owner = db.query(models.User).filter(models.User.id == store.owner_user_id).first()
        if owner:
            notifications.notify_owner_store_status(owner.email, store.name, store.status)
    return store


@app.patch("/api/stores/{store_id}", response_model=schemas.StoreOut)
def update_store_info(
    store_id: int,
    payload: schemas.StoreUpdate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.require_roles("admin", "super_admin")),
):
    if current_user.role == "admin" and current_user.store_id != store_id:
        raise HTTPException(status_code=403, detail="لا يمكنك تعديل متجر آخر")
    store = db.query(models.Store).filter(models.Store.id == store_id).first()
    if not store:
        raise HTTPException(status_code=404, detail="المتجر غير موجود")
    for key, value in payload.model_dump(exclude_unset=True).items():
        setattr(store, key, value)
    db.commit()
    db.refresh(store)
    return store


@app.delete("/api/stores/{store_id}")
def delete_store(
    store_id: int,
    db: Session = Depends(get_db),
    _: models.User = Depends(auth.require_roles("super_admin")),
):
    store = db.query(models.Store).filter(models.Store.id == store_id).first()
    if not store:
        raise HTTPException(status_code=404, detail="المتجر غير موجود")
    db.delete(store)
    db.commit()
    return {"deleted": True, "id": store_id}


# ==================== DELIVERY ZONES ====================
@app.get("/api/delivery-zones", response_model=List[schemas.DeliveryZoneOut])
def list_delivery_zones(
    store_id: Optional[int] = Query(default=None),
    db: Session = Depends(get_db),
):
    q = db.query(models.DeliveryZone)
    if store_id is not None:
        q = q.filter((models.DeliveryZone.store_id == store_id) | (models.DeliveryZone.store_id == None))
    return q.order_by(models.DeliveryZone.is_active.desc(), models.DeliveryZone.fee.asc()).all()


@app.post("/api/delivery-zones", response_model=schemas.DeliveryZoneOut, status_code=201)
def create_delivery_zone(
    payload: schemas.DeliveryZoneCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.require_permission("settings")),
):
    name = payload.name.strip()
    store_id = None if current_user.role == "super_admin" else current_user.store_id
    if db.query(models.DeliveryZone).filter(models.DeliveryZone.name == name, models.DeliveryZone.store_id == store_id).first():
        raise HTTPException(status_code=400, detail="هذه المنطقة موجودة مسبقاً")
    zone = models.DeliveryZone(store_id=store_id, name=name, fee=payload.fee, is_active=payload.is_active)
    db.add(zone)
    db.commit()
    db.refresh(zone)
    return zone


@app.patch("/api/delivery-zones/{zone_id}", response_model=schemas.DeliveryZoneOut)
def update_delivery_zone(
    zone_id: int,
    payload: schemas.DeliveryZoneCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.require_permission("settings")),
):
    zone = db.query(models.DeliveryZone).filter(models.DeliveryZone.id == zone_id).first()
    if not zone:
        raise HTTPException(status_code=404, detail="المنطقة غير موجودة")
    if current_user.role != "super_admin" and zone.store_id != current_user.store_id:
        raise HTTPException(status_code=403, detail="لا يمكنك تعديل منطقة تخص متجراً آخر")
    zone.name = payload.name.strip()
    zone.fee = payload.fee
    zone.is_active = payload.is_active
    db.commit()
    db.refresh(zone)
    return zone


@app.delete("/api/delivery-zones/{zone_id}")
def delete_delivery_zone(
    zone_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.require_permission("settings")),
):
    zone = db.query(models.DeliveryZone).filter(models.DeliveryZone.id == zone_id).first()
    if not zone:
        raise HTTPException(status_code=404, detail="المنطقة غير موجودة")
    if current_user.role != "super_admin" and zone.store_id != current_user.store_id:
        raise HTTPException(status_code=403, detail="لا يمكنك حذف منطقة تخص متجراً آخر")
    db.delete(zone)
    db.commit()
    return {"deleted": True, "id": zone_id}


# ==================== GIFT WRAP OPTIONS ====================
@app.get("/api/gift-wraps", response_model=List[schemas.GiftWrapOut])
def list_gift_wraps(
    store_id: Optional[int] = Query(default=None),
    db: Session = Depends(get_db),
):
    q = db.query(models.GiftWrapOption)
    if store_id is not None:
        q = q.filter((models.GiftWrapOption.store_id == store_id) | (models.GiftWrapOption.store_id == None))
    return q.filter(models.GiftWrapOption.is_active == True).order_by(models.GiftWrapOption.fee.asc()).all()


@app.post("/api/gift-wraps", response_model=schemas.GiftWrapOut, status_code=201)
def create_gift_wrap(
    payload: schemas.GiftWrapCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.require_permission("settings")),
):
    name = payload.name.strip()
    store_id = None if current_user.role == "super_admin" else current_user.store_id
    if db.query(models.GiftWrapOption).filter(models.GiftWrapOption.name == name, models.GiftWrapOption.store_id == store_id).first():
        raise HTTPException(status_code=400, detail="هذا النوع من التغليف موجود مسبقاً")
    wrap = models.GiftWrapOption(store_id=store_id, name=name, fee=payload.fee, is_active=True)
    db.add(wrap)
    db.commit()
    db.refresh(wrap)
    return wrap


@app.delete("/api/gift-wraps/{wrap_id}")
def delete_gift_wrap(
    wrap_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.require_permission("settings")),
):
    wrap = db.query(models.GiftWrapOption).filter(models.GiftWrapOption.id == wrap_id).first()
    if not wrap:
        raise HTTPException(status_code=404, detail="نوع التغليف غير موجود")
    if current_user.role != "super_admin" and wrap.store_id != current_user.store_id:
        raise HTTPException(status_code=403, detail="لا يمكنك حذف تغليف يخص متجراً آخر")
    db.delete(wrap)
    db.commit()
    return {"deleted": True, "id": wrap_id}


@app.get("/api/products", response_model=List[schemas.ProductOut])
def list_products(
    category_id: Optional[int] = Query(default=None),
    store_id: Optional[int] = Query(default=None),
    search: Optional[str] = Query(default=None),
    featured: Optional[bool] = Query(default=None),
    db: Session = Depends(get_db),
):
    q = db.query(models.Product).filter(models.Product.is_active == True)
    if store_id is not None:
        q = q.filter(models.Product.store_id == store_id)
    if category_id is not None:
        q = q.filter(models.Product.category_id == category_id)
    if featured is not None:
        q = q.filter(models.Product.is_featured == featured)
    if search:
        term = f"%{search.strip()}%"
        q = q.filter(models.Product.name.ilike(term) | models.Product.description.ilike(term))
    return q.order_by(models.Product.id.desc()).all()


@app.post("/api/products/upload-image")
async def upload_product_image(
    payload: schemas.ImageUploadPayload,
    _: models.User = Depends(auth.require_permission("products")),
):
    ext = os.path.splitext(payload.filename or "")[1].lower()
    if ext not in ALLOWED_IMAGE_EXTS:
        ext = ".png"
    if "," not in payload.data_url:
        raise HTTPException(status_code=400, detail="صيغة الصورة غير صالحة")
    _, b64_data = payload.data_url.split(",", 1)
    try:
        raw_bytes = base64.b64decode(b64_data)
    except Exception:
        raise HTTPException(status_code=400, detail="تعذر قراءة بيانات الصورة")
    if len(raw_bytes) > 5 * 1024 * 1024:
        raise HTTPException(status_code=400, detail="حجم الصورة يجب أن لا يتجاوز 5 ميجابايت")
    filename = f"{uuid.uuid4().hex}{ext}"
    await save_uploaded_image(filename, raw_bytes)
    return {"image_url": f"/uploads/{filename}"}


@app.post("/api/products", response_model=schemas.ProductOut, status_code=201)
def create_product(
    payload: schemas.ProductCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.require_permission("products")),
):
    data = payload.model_dump()
    if current_user.role != "super_admin":
        data["store_id"] = current_user.store_id
    product = models.Product(**data)
    db.add(product)
    db.commit()
    db.refresh(product)
    return product


@app.patch("/api/products/{product_id}", response_model=schemas.ProductOut)
def update_product(
    product_id: int,
    payload: schemas.ProductUpdate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.require_permission("products")),
):
    product = db.query(models.Product).filter(models.Product.id == product_id).first()
    if not product:
        raise HTTPException(status_code=404, detail="المنتج غير موجود")
    if current_user.role != "super_admin" and product.store_id != current_user.store_id:
        raise HTTPException(status_code=403, detail="لا يمكنك تعديل منتج يخص متجراً آخر")
    updates = payload.model_dump(exclude_unset=True)
    if current_user.role != "super_admin":
        updates.pop("store_id", None)
    for key, value in updates.items():
        setattr(product, key, value)
    db.commit()
    db.refresh(product)
    return product


@app.delete("/api/products/{product_id}")
def delete_product(
    product_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.require_permission("products")),
):
    product = db.query(models.Product).filter(models.Product.id == product_id).first()
    if not product:
        raise HTTPException(status_code=404, detail="المنتج غير موجود")
    if current_user.role != "super_admin" and product.store_id != current_user.store_id:
        raise HTTPException(status_code=403, detail="لا يمكنك حذف منتج يخص متجراً آخر")
    db.delete(product)
    db.commit()
    return {"deleted": True, "id": product_id}


@app.get("/api/orders", response_model=List[schemas.OrderOut])
def list_orders(
    status: Optional[str] = Query(default=None),
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.require_permission("orders")),
):
    q = db.query(models.Order)
    if current_user.role != "super_admin":
        q = q.filter(models.Order.store_id == current_user.store_id)
    if status:
        q = q.filter(models.Order.status == status)
    return q.order_by(models.Order.created_at.desc()).all()


@app.get("/api/orders/{order_number}", response_model=schemas.OrderOut)
def get_order_by_number(order_number: str, db: Session = Depends(get_db)):
    order = db.query(models.Order).filter(models.Order.order_number == order_number.strip().upper()).first()
    if not order:
        raise HTTPException(status_code=404, detail="الطلب غير موجود")
    return order


@app.post("/api/orders", response_model=schemas.OrderOut, status_code=201)
def create_order(
    payload: schemas.OrderCreate,
    db: Session = Depends(get_db),
    current_user: Optional[models.User] = Depends(auth.get_optional_user),
):
    if payload.fulfillment_type == "delivery" and not (payload.delivery_address or "").strip():
        raise HTTPException(status_code=400, detail="يرجى إدخال عنوان التوصيل")

    subtotal = 0.0
    wrap_fee = 0.0
    order_items = []
    store_ids = set()

    for item in payload.items:
        product = db.query(models.Product).filter(models.Product.id == item.product_id).first()
        if not product:
            raise HTTPException(status_code=404, detail=f"المنتج رقم {item.product_id} غير موجود")
        if product.store_id is not None:
            store_ids.add(product.store_id)
        if len(store_ids) > 1:
            raise HTTPException(status_code=400, detail="لا يمكن جمع منتجات من متاجر مختلفة في طلب واحد")
        if product.stock_qty < item.quantity:
            raise HTTPException(status_code=400, detail=f"الكمية المتوفرة من {product.name} غير كافية")

        line_total = float(product.price) * item.quantity
        subtotal += line_total
        if item.gift_wrap and item.gift_wrap != "بدون تغليف":
            wrap_row = db.query(models.GiftWrapOption).filter(models.GiftWrapOption.name == item.gift_wrap).first()
            unit_wrap_fee = float(wrap_row.fee) if wrap_row else GIFT_WRAP_FEE
            wrap_fee += unit_wrap_fee * item.quantity

        product.stock_qty -= item.quantity
        order_items.append(
            models.OrderItem(
                product_id=product.id,
                product_name=product.name,
                unit_price=float(product.price),
                quantity=item.quantity,
                gift_wrap=item.gift_wrap,
                greeting_card=item.greeting_card,
                line_total=line_total,
            )
        )

    delivery_fee = 0.0
    delivery_address_text = payload.delivery_address.strip() if payload.delivery_address else None
    if payload.fulfillment_type == "delivery":
        if payload.delivery_zone_id:
            zone = db.query(models.DeliveryZone).filter(models.DeliveryZone.id == payload.delivery_zone_id).first()
            if zone:
                delivery_fee = float(zone.fee)
                delivery_address_text = f"{zone.name} - {delivery_address_text}" if delivery_address_text else zone.name
            else:
                delivery_fee = 0.0
        else:
            delivery_fee = 0.0
    total = subtotal + wrap_fee + delivery_fee
    order_number = f"HL-{random.randint(10000, 99999)}"

    inferred_store_id = next(iter(store_ids), None) or payload.store_id

    order = models.Order(
        order_number=order_number,
        store_id=inferred_store_id,
        user_id=current_user.id if current_user else None,
        customer_name=payload.customer_name.strip(),
        customer_phone=payload.customer_phone.strip(),
        fulfillment_type=payload.fulfillment_type,
        delivery_address=delivery_address_text,
        payment_method=payload.payment_method,
        delivery_fee=delivery_fee,
        wrap_fee=wrap_fee,
        subtotal=subtotal,
        total_amount=total,
        gift_message=payload.gift_message,
        status="pending",
        notes=payload.notes,
        items=order_items,
        history=[models.OrderStatusHistory(status="pending", note="تم استلام الطلب بنجاح")],
    )
    db.add(order)
    db.commit()
    db.refresh(order)

    if inferred_store_id:
        store = db.query(models.Store).filter(models.Store.id == inferred_store_id).first()
        if store and store.owner_user_id:
            owner = db.query(models.User).filter(models.User.id == store.owner_user_id).first()
            if owner and owner.email:
                notifications.notify_store_owner_new_order(
                    owner_email=owner.email,
                    store_name=store.name,
                    order_number=order.order_number,
                    customer_name=order.customer_name,
                    customer_phone=order.customer_phone,
                    fulfillment_type=order.fulfillment_type,
                    total_amount=float(order.total_amount),
                )
    return order


@app.patch("/api/orders/{order_id}/status", response_model=schemas.OrderOut)
def update_order_status(
    order_id: int,
    payload: schemas.OrderStatusUpdate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.require_permission("orders")),
):
    order = db.query(models.Order).filter(models.Order.id == order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="الطلب غير موجود")
    if current_user.role != "super_admin" and order.store_id != current_user.store_id:
        raise HTTPException(status_code=403, detail="لا يمكنك تعديل طلب يخص متجراً آخر")
    order.status = payload.status
    db.add(
        models.OrderStatusHistory(
            order_id=order.id,
            status=payload.status,
            note=payload.note or f"تحديث الحالة إلى {payload.status}",
        )
    )
    db.commit()
    db.refresh(order)
    return order


@app.get("/api/dashboard/stats", response_model=schemas.DashboardStats)
def dashboard_stats(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.require_permission("reports")),
):
    pq = db.query(models.Product)
    oq = db.query(models.Order)
    if current_user.role != "super_admin":
        pq = pq.filter(models.Product.store_id == current_user.store_id)
        oq = oq.filter(models.Order.store_id == current_user.store_id)
    products = pq.all()
    orders = oq.all()
    return schemas.DashboardStats(
        total_products=len(products),
        low_stock_products=sum(1 for p in products if p.stock_qty <= 5),
        total_orders=len(orders),
        pending_orders=sum(1 for o in orders if o.status in ("pending", "confirmed")),
        preparing_orders=sum(1 for o in orders if o.status in ("preparing", "ready", "out_for_delivery", "ready_for_pickup")),
        completed_orders=sum(1 for o in orders if o.status in ("delivered", "picked_up")),
        total_revenue=sum(float(o.total_amount) for o in orders if o.status != "cancelled"),
    )
