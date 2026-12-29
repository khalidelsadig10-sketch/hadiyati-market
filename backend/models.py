from datetime import datetime
from sqlalchemy import (
    Boolean,
    Column,
    DateTime,
    Float,
    ForeignKey,
    Integer,
    String,
    Text,
)
from sqlalchemy.orm import relationship

from database import Base


class Store(Base):
    __tablename__ = "stores"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(160), nullable=False)
    slug = Column(String(180), unique=True, nullable=False, index=True)
    description = Column(Text, default="")
    category = Column(String(80), default="هدايا ومنوعات")
    city = Column(String(80), default="الخرطوم")
    whatsapp_number = Column(String(30), nullable=True)
    logo_url = Column(String(500), nullable=True)
    logo_emoji = Column(String(16), default="🏪")
    owner_user_id = Column(Integer, nullable=True)
    status = Column(String(20), nullable=False, default="pending")  # pending | approved | rejected
    created_at = Column(DateTime, default=datetime.utcnow)


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    store_id = Column(Integer, ForeignKey("stores.id", ondelete="SET NULL"), nullable=True)
    full_name = Column(String(120), nullable=False)
    email = Column(String(160), unique=True, nullable=False, index=True)
    phone = Column(String(30), nullable=True)
    password_hash = Column(String(255), nullable=False)
    role = Column(String(20), nullable=False, default="customer")  # customer | staff | admin | super_admin
    permissions_json = Column(Text, default='["orders"]')
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)


class Category(Base):
    __tablename__ = "categories"

    id = Column(Integer, primary_key=True, index=True)
    name_ar = Column(String(100), nullable=False)
    name_en = Column(String(100), nullable=True)
    slug = Column(String(120), unique=True, nullable=False, index=True)
    icon = Column(String(32), default="🎁")
    sort_order = Column(Integer, default=0)

    products = relationship("Product", back_populates="category")


class Product(Base):
    __tablename__ = "products"

    id = Column(Integer, primary_key=True, index=True)
    store_id = Column(Integer, ForeignKey("stores.id", ondelete="CASCADE"), nullable=True)
    category_id = Column(Integer, ForeignKey("categories.id", ondelete="SET NULL"), nullable=True)
    name = Column(String(160), nullable=False)
    description = Column(Text, default="")
    price = Column(Float, nullable=False)
    old_price = Column(Float, nullable=True)
    stock_qty = Column(Integer, default=0)
    image_url = Column(String(500), nullable=True)
    gallery_json = Column(Text, default="[]")
    image_emoji = Column(String(16), default="🎁")
    badge = Column(String(60), nullable=True)
    accent = Column(String(24), default="pink")
    is_featured = Column(Boolean, default=False)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    category = relationship("Category", back_populates="products")


class Order(Base):
    __tablename__ = "orders"

    id = Column(Integer, primary_key=True, index=True)
    order_number = Column(String(32), unique=True, nullable=False, index=True)
    store_id = Column(Integer, ForeignKey("stores.id", ondelete="SET NULL"), nullable=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="SET NULL"), nullable=True)
    customer_name = Column(String(120), nullable=False)
    customer_phone = Column(String(30), nullable=False)
    fulfillment_type = Column(String(20), nullable=False, default="delivery")  # delivery | pickup
    delivery_address = Column(String(255), nullable=True)
    payment_method = Column(String(30), default="cod")
    delivery_fee = Column(Float, default=0.0)
    wrap_fee = Column(Float, default=0.0)
    subtotal = Column(Float, default=0.0)
    total_amount = Column(Float, default=0.0)
    gift_message = Column(String(300), nullable=True)
    status = Column(String(30), default="pending", index=True)
    notes = Column(String(300), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    items = relationship("OrderItem", back_populates="order", cascade="all, delete-orphan")
    history = relationship("OrderStatusHistory", back_populates="order", cascade="all, delete-orphan")


class OrderItem(Base):
    __tablename__ = "order_items"

    id = Column(Integer, primary_key=True, index=True)
    order_id = Column(Integer, ForeignKey("orders.id", ondelete="CASCADE"), nullable=False)
    product_id = Column(Integer, ForeignKey("products.id", ondelete="SET NULL"), nullable=True)
    product_name = Column(String(160), nullable=False)
    unit_price = Column(Float, nullable=False)
    quantity = Column(Integer, default=1)
    gift_wrap = Column(String(80), nullable=True)
    greeting_card = Column(String(300), nullable=True)
    line_total = Column(Float, nullable=False)

    order = relationship("Order", back_populates="items")


class OrderStatusHistory(Base):
    __tablename__ = "order_status_history"

    id = Column(Integer, primary_key=True, index=True)
    order_id = Column(Integer, ForeignKey("orders.id", ondelete="CASCADE"), nullable=False)
    status = Column(String(40), nullable=False)
    note = Column(String(255), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    order = relationship("Order", back_populates="history")


class DeliveryZone(Base):
    __tablename__ = "delivery_zones"

    id = Column(Integer, primary_key=True, index=True)
    store_id = Column(Integer, ForeignKey("stores.id", ondelete="CASCADE"), nullable=True)
    name = Column(String(120), nullable=False)
    fee = Column(Float, nullable=False, default=0.0)
    is_active = Column(Boolean, default=True)


class GiftWrapOption(Base):
    __tablename__ = "gift_wrap_options"

    id = Column(Integer, primary_key=True, index=True)
    store_id = Column(Integer, ForeignKey("stores.id", ondelete="CASCADE"), nullable=True)
    name = Column(String(120), nullable=False)
    fee = Column(Float, nullable=False, default=0.0)
    is_active = Column(Boolean, default=True)
