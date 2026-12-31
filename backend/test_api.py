"""End-to-end verification tests for Hadiyati Market FastAPI backend."""
import os
import sys
from types import SimpleNamespace

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
os.environ.setdefault("SUPERADMIN_EMAIL", "root@test.local")
os.environ.setdefault("SUPERADMIN_PASSWORD", "test-superadmin-password-123")
os.environ.setdefault("ENABLE_DEMO_ACCOUNTS", "true")

from fastapi import HTTPException
import main
import models
import schemas
import auth
import notifications


def _mock_request(ip: str = "127.0.0.1"):
    return SimpleNamespace(client=SimpleNamespace(host=ip))


def run_tests():
    # Use fresh isolated test database
    test_db_path = os.path.join(os.path.dirname(__file__), "test_hola.db")
    if os.path.exists(test_db_path):
        os.remove(test_db_path)

    from sqlalchemy import create_engine
    from sqlalchemy.orm import sessionmaker

    engine = create_engine(f"sqlite:///{test_db_path}", connect_args={"check_same_thread": False})
    TestingSession = sessionmaker(autocommit=False, autoflush=False, bind=engine)
    models.Base.metadata.create_all(bind=engine)

    # Override SessionLocal and prevent real SMTP calls during automated tests
    orig_session = main.SessionLocal
    orig_run_async = notifications._run_async
    sent_alerts = []
    notifications._run_async = lambda fn, *args: sent_alerts.append((fn.__name__, args))
    main._RATE_BUCKETS.clear()
    main.SessionLocal = TestingSession
    main.seed_database()
    db = TestingSession()

    try:
        req = _mock_request("10.0.0.1")

        # 1. Health & Seed
        assert main.root()["status"] == "ok"
        cats = main.list_categories(db)
        assert len(cats) == 5, f"Expected 5 categories, got {len(cats)}"
        prods = main.list_products(None, None, None, None, db)
        assert len(prods) == 6, f"Expected 6 products, got {len(prods)}"

        # 2. Auth Login (Admin & Staff)
        admin_tok = main.login_user(schemas.UserLogin(email="admin@holagifts.com", password="admin123"), req, db)
        assert admin_tok.user.role == "admin"
        staff_tok = main.login_user(schemas.UserLogin(email="staff@holagifts.com", password="staff123"), req, db)
        assert staff_tok.user.role == "staff"

        # 3. Customer Registration
        cust_tok = main.register_user(
            schemas.UserRegister(full_name="Test Customer", email="cust@test.com", phone="0911111111", password="password123"),
            req,
            db,
        )
        assert cust_tok.user.role == "customer"

        # 4. Verify JWT Token Decoding
        decoded = auth.decode_access_token(admin_tok.access_token)
        assert decoded and decoded["role"] == "admin"

        # 5. Admin Product Create / Update / Delete
        new_prod = main.create_product(
            schemas.ProductCreate(
                category_id=cats[0].id,
                name="بوكس تجريبي",
                description="وصف تجريبي",
                price=5000,
                stock_qty=10,
            ),
            db,
            admin_tok.user,
        )
        assert new_prod.id is not None

        updated = main.update_product(new_prod.id, schemas.ProductUpdate(price=5500), db, admin_tok.user)
        assert updated.price == 5500

        # 6. Create Delivery Order & Check Stock Decrement + Owner Notification
        zones = main.list_delivery_zones(None, db)
        order = main.create_order(
            schemas.OrderCreate(
                customer_name="أحمد",
                customer_phone="0912345678",
                fulfillment_type="delivery",
                delivery_zone_id=zones[0].id,
                delivery_address="الخرطوم",
                items=[schemas.OrderItemCreate(product_id=new_prod.id, quantity=2, gift_wrap="تغليف وردي فاخر", greeting_card="مبروك")],
            ),
            db,
            cust_tok.user,
        )
        assert order.order_number.startswith("HL-")
        assert order.total_amount == (5500 * 2) + (1000 * 2) + float(zones[0].fee)
        db.refresh(updated)
        assert updated.stock_qty == 8
        assert any(a[1][0] == "admin@holagifts.com" for a in sent_alerts), "Expected new-order email alert to store owner"

        # 7. Order Tracking & My Orders
        tracked = main.get_order_by_number(order.order_number, order.customer_phone, req, db)
        assert tracked.id == order.id
        mine = main.my_orders(cust_tok.user, db)
        assert len(mine) == 1

        # 8. Order Status Update & Scoped Dashboard Stats
        main.update_order_status(order.id, schemas.OrderStatusUpdate(status="preparing", note="بدأ التجهيز"), db, staff_tok.user)
        stats = main.dashboard_stats(db, staff_tok.user)
        assert stats.total_orders == 1
        assert stats.preparing_orders == 1
        assert stats.total_revenue == order.total_amount

        # 9. Invalid Login raises 401
        try:
            main.login_user(schemas.UserLogin(email="admin@holagifts.com", password="wrong"), req, db)
            raise AssertionError("Expected 401 for wrong password")
        except HTTPException as e:
            assert e.status_code == 401

        # 10. Second store request + strict cross-store isolation
        store2 = main.request_new_store(
            schemas.StoreRequestCreate(
                store_name="متجر الورود",
                category="ورود",
                city="بحري",
                whatsapp_number="0912222222",
                owner_name="منى",
                owner_email="owner2@test.com",
                owner_password="password123",
            ),
            req,
            db,
        )
        owner2 = main.login_user(schemas.UserLogin(email="owner2@test.com", password="password123"), req, db).user
        store2_prod = main.create_product(
            schemas.ProductCreate(category_id=cats[0].id, name="وردة المتجر الثاني", price=3000, stock_qty=5),
            db,
            owner2,
        )

        # 11. Cross-store order status update must return 403
        try:
            main.update_order_status(order.id, schemas.OrderStatusUpdate(status="delivered"), db, owner2)
            raise AssertionError("Expected 403 for cross-store order status update")
        except HTTPException as e:
            assert e.status_code == 403

        # 12. Scoped dashboard stats for store 2 must show 0 orders / 1 product
        stats2 = main.dashboard_stats(db, owner2)
        assert stats2.total_orders == 0 and stats2.total_products == 1

        # 13. Cross-store mixed order must return 400
        try:
            main.create_order(
                schemas.OrderCreate(
                    customer_name="خالد",
                    customer_phone="0912345678",
                    fulfillment_type="pickup",
                    items=[
                        schemas.OrderItemCreate(product_id=new_prod.id, quantity=1),
                        schemas.OrderItemCreate(product_id=store2_prod.id, quantity=1),
                    ],
                ),
                db,
                cust_tok.user,
            )
            raise AssertionError("Expected 400 for cross-store mixed order")
        except HTTPException as e:
            assert e.status_code == 400

        # 14. Staff permission helper checks
        assert auth.has_permission(staff_tok.user, "orders") is True
        assert auth.has_permission(staff_tok.user, "products") is False
        prod_staff = main.create_staff(
            schemas.StaffCreate(
                full_name="موظف منتجات",
                email="prodstaff@test.com",
                password="password123",
                permissions=["products"],
            ),
            db,
            admin_tok.user,
        )
        assert auth.has_permission(prod_staff, "products") is True
        assert auth.has_permission(prod_staff, "orders") is False

        # Cleanup product
        res = main.delete_product(new_prod.id, db, admin_tok.user)
        assert res["deleted"] is True

        print("ALL_14_TESTS_PASSED=TRUE")
    finally:
        db.close()
        engine.dispose()
        main.SessionLocal = orig_session
        notifications._run_async = orig_run_async
        if os.path.exists(test_db_path):
            os.remove(test_db_path)


if __name__ == "__main__":
    run_tests()
