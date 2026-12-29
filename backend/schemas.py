from datetime import datetime
from typing import List, Literal, Optional
from pydantic import BaseModel, Field


class CategoryOut(BaseModel):
    id: int
    name_ar: str
    name_en: Optional[str] = None
    slug: str
    icon: str
    sort_order: int

    class Config:
        from_attributes = True


class ProductBase(BaseModel):
    store_id: Optional[int] = None
    category_id: Optional[int] = None
    name: str = Field(..., min_length=2, max_length=160)
    description: str = ""
    price: float = Field(..., gt=0)
    old_price: Optional[float] = None
    stock_qty: int = Field(default=0, ge=0)
    image_url: Optional[str] = None
    gallery_json: Optional[str] = "[]"
    image_emoji: str = "🎁"
    badge: Optional[str] = None
    accent: str = "pink"
    is_featured: bool = False
    is_active: bool = True


class ProductCreate(ProductBase):
    pass


class ProductUpdate(BaseModel):
    category_id: Optional[int] = None
    name: Optional[str] = None
    description: Optional[str] = None
    price: Optional[float] = Field(default=None, gt=0)
    old_price: Optional[float] = None
    stock_qty: Optional[int] = Field(default=None, ge=0)
    image_url: Optional[str] = None
    gallery_json: Optional[str] = None
    image_emoji: Optional[str] = None
    badge: Optional[str] = None
    accent: Optional[str] = None
    is_featured: Optional[bool] = None
    is_active: Optional[bool] = None


class ProductOut(ProductBase):
    id: int
    created_at: datetime

    class Config:
        from_attributes = True


class OrderItemCreate(BaseModel):
    product_id: int
    quantity: int = Field(default=1, ge=1)
    gift_wrap: Optional[str] = None
    greeting_card: Optional[str] = None


class OrderItemOut(BaseModel):
    id: int
    product_id: Optional[int]
    product_name: str
    unit_price: float
    quantity: int
    gift_wrap: Optional[str]
    greeting_card: Optional[str]
    line_total: float

    class Config:
        from_attributes = True


class OrderStatusHistoryOut(BaseModel):
    id: int
    status: str
    note: Optional[str]
    created_at: datetime

    class Config:
        from_attributes = True


class OrderCreate(BaseModel):
    store_id: Optional[int] = None
    customer_name: str = Field(..., min_length=2, max_length=120)
    customer_phone: str = Field(..., min_length=6, max_length=30)
    fulfillment_type: Literal["delivery", "pickup"] = "delivery"
    delivery_zone_id: Optional[int] = None
    delivery_address: Optional[str] = None
    payment_method: str = "cod"
    gift_message: Optional[str] = None
    notes: Optional[str] = None
    items: List[OrderItemCreate] = Field(..., min_length=1)


class OrderStatusUpdate(BaseModel):
    status: Literal[
        "pending",
        "confirmed",
        "preparing",
        "ready",
        "out_for_delivery",
        "ready_for_pickup",
        "delivered",
        "picked_up",
        "cancelled",
    ]
    note: Optional[str] = None


class OrderOut(BaseModel):
    id: int
    order_number: str
    customer_name: str
    customer_phone: str
    fulfillment_type: str
    delivery_address: Optional[str]
    payment_method: str
    delivery_fee: float
    wrap_fee: float
    subtotal: float
    total_amount: float
    gift_message: Optional[str]
    status: str
    notes: Optional[str]
    created_at: datetime
    items: List[OrderItemOut] = []
    history: List[OrderStatusHistoryOut] = []

    class Config:
        from_attributes = True


class DashboardStats(BaseModel):
    total_products: int
    low_stock_products: int
    total_orders: int
    pending_orders: int
    preparing_orders: int
    completed_orders: int
    total_revenue: float


class UserRegister(BaseModel):
    full_name: str = Field(..., min_length=2, max_length=120)
    email: str = Field(..., min_length=5, max_length=160)
    phone: Optional[str] = None
    password: str = Field(..., min_length=6, max_length=100)


class UserLogin(BaseModel):
    email: str
    password: str


class ChangePasswordPayload(BaseModel):
    current_password: str
    new_password: str = Field(..., min_length=6, max_length=100)


class UserOut(BaseModel):
    id: int
    store_id: Optional[int] = None
    full_name: str
    email: str
    phone: Optional[str] = None
    role: str
    permissions_json: Optional[str] = '["orders"]'

    class Config:
        from_attributes = True


class TokenOut(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut


class ImageUploadPayload(BaseModel):
    filename: str
    data_url: str


class DeliveryZoneCreate(BaseModel):
    name: str = Field(..., min_length=2, max_length=120)
    fee: float = Field(default=0, ge=0)
    is_active: bool = True


class DeliveryZoneOut(DeliveryZoneCreate):
    id: int
    is_active: bool = True

    class Config:
        from_attributes = True


class GiftWrapCreate(BaseModel):
    name: str = Field(..., min_length=2, max_length=120)
    fee: float = Field(..., ge=0)


class GiftWrapOut(GiftWrapCreate):
    id: int
    is_active: bool = True

    class Config:
        from_attributes = True


class StoreRequestCreate(BaseModel):
    store_name: str = Field(..., min_length=2, max_length=160)
    category: str = "هدايا ومنوعات"
    city: str = "الخرطوم"
    whatsapp_number: Optional[str] = None
    description: str = ""
    logo_url: Optional[str] = None
    logo_emoji: str = "🏪"
    owner_name: str = Field(..., min_length=2, max_length=120)
    owner_email: str = Field(..., min_length=5, max_length=160)
    owner_password: str = Field(..., min_length=6, max_length=100)


class StoreStatusUpdate(BaseModel):
    status: Literal["pending", "approved", "rejected"]


class StoreUpdate(BaseModel):
    name: Optional[str] = Field(default=None, min_length=2, max_length=160)
    category: Optional[str] = None
    city: Optional[str] = None
    whatsapp_number: Optional[str] = None
    description: Optional[str] = None
    logo_url: Optional[str] = None
    logo_emoji: Optional[str] = None


class StoreOut(BaseModel):
    id: int
    name: str
    slug: str
    description: str = ""
    category: str = "هدايا ومنوعات"
    city: str = "الخرطوم"
    whatsapp_number: Optional[str] = None
    logo_url: Optional[str] = None
    logo_emoji: str = "🏪"
    owner_user_id: Optional[int] = None
    status: str
    created_at: datetime

    class Config:
        from_attributes = True


class StaffCreate(BaseModel):
    full_name: str = Field(..., min_length=2, max_length=120)
    email: str = Field(..., min_length=5, max_length=160)
    phone: Optional[str] = None
    password: str = Field(..., min_length=6, max_length=100)
    permissions: List[str] = Field(default_factory=lambda: ["orders"])


class StaffPermissionsUpdate(BaseModel):
    permissions: List[str]
