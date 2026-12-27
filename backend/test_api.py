"""End-to-end verification tests for Hola Gifts FastAPI backend."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from fastapi import HTTPException
import main
import models
import schemas
import auth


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

    # Override SessionLocal for seed
    orig_session = main.SessionLocal
    main.SessionLocal = TestingSession
    main.seed_database()
    db = TestingSession()

    try:
        # 1. Health & Seed
        assert main.root()["status"] == "ok"
        cats = main.list_categories(db)
        assert len(cats) == 5, f"Expected 5 categories, got {len(cats)}"
        prods = main.list_products(None, None, None, None, db)
        assert len(prods) == 6, f"Expected 6 products, got {len(prods)}"

        # 2. Auth Login (Admin & Staff)
        admin_tok = main.login_user(schemas.UserLogin(email="admin@holagifts.com", password="admin123"), db)
        assert admin_tok.user.role == "admin"
        staff_tok = main.login_user(schemas.UserLogin(email="staff@holagifts.com", password="staff123"), db)
        assert staff_tok.user.role == "staff"

        # 3. Customer Registration
        cust_tok = main.register_user(
            schemas.UserRegister(full_name="Test Customer", email="cust@test.com", phone="0911111111", password="password123"),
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

        # 6. Create Delivery Order & Check Stock Decrement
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

        # 7. Order Tracking & My Orders
        tracked = main.get_order_by_number(order.order_number, db)
        assert tracked.id == order.id
        mine = main.my_orders(cust_tok.user, db)
        assert len(mine) == 1

        # 8. Order Status Update & Dashboard Stats
        main.update_order_status(order.id, schemas.OrderStatusUpdate(status="preparing", note="بدأ التجهيز"), db, staff_tok.user)
        stats = main.dashboard_stats(db, staff_tok.user)
        assert stats.total_orders == 1
        assert stats.preparing_orders == 1
        assert stats.total_revenue == order.total_amount

        # 9. Invalid Login raises 401
        try:
            main.login_user(schemas.UserLogin(email="admin@holagifts.com", password="wrong"), db)
            raise AssertionError("Expected 401 for wrong password")
        except HTTPException as e:
            assert e.status_code == 401

        # 10. Cleanup product
        res = main.delete_product(new_prod.id, db, admin_tok.user)
        assert res["deleted"] is True

        print("ALL_10_TESTS_PASSED=TRUE")
    finally:
        db.close()
        engine.dispose()
        main.SessionLocal = orig_session
        if os.path.exists(test_db_path):
            os.remove(test_db_path)


if __name__ == "__main__":
    run_tests()
