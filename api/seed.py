import sys
import os
sys.path.append(os.path.dirname(__file__))

from app.core.db import SessionLocal
from app.models.user import User, UserRole
from app.models.forecast import ForecastRecord
from app.core.security import get_password_hash

db = SessionLocal()

# Check if user exists
user = db.query(User).filter(User.email == "admin@example.com").first()
if not user:
    print("Creating admin user...")
    admin = User(
        email="admin@example.com",
        hashed_password=get_password_hash("password123"),
        role=UserRole.ADMIN
    )
    db.add(admin)
    db.commit()
    db.refresh(admin)
    user_id = admin.id
else:
    print("Admin user already exists.")
    user_id = user.id

# Add a sample forecast
record = db.query(ForecastRecord).filter(ForecastRecord.sku == "SKU-1001").first()
if not record:
    print("Creating sample forecast...")
    f1 = ForecastRecord(
        sku="SKU-1001",
        category="Beverages",
        channel="Retail",
        period="2026-Q1",
        forecasted_units=15000,
        historical_units=12000,
        created_by_id=user_id
    )
    f2 = ForecastRecord(
        sku="SKU-2005",
        category="Snacks",
        channel="Wholesale",
        period="2026-Q1",
        forecasted_units=8500,
        historical_units=9000,
        created_by_id=user_id
    )
    db.add_all([f1, f2])
    db.commit()

print("Database seeded successfully!")
db.close()
