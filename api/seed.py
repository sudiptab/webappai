import sys
import os
sys.path.append(os.path.dirname(__file__))

from app.core.db import SessionLocal
from app.models.user import User, UserRole
from app.models.forecast import ForecastRecord
from app.core.security import get_password_hash

db = SessionLocal()

# ── Seed users (one per role) ─────────────────────────────────────────────────
seed_users = [
    {"email": "admin@example.com",   "password": "password123", "role": UserRole.ADMIN},
    {"email": "analyst@example.com", "password": "password123", "role": UserRole.ANALYST},
    {"email": "viewer@example.com",  "password": "password123", "role": UserRole.VIEWER},
]

user_ids = {}
for u in seed_users:
    existing = db.query(User).filter(User.email == u["email"]).first()
    if not existing:
        print(f"Creating {u['role'].value} user: {u['email']}…")
        new_user = User(
            email=u["email"],
            hashed_password=get_password_hash(u["password"]),
            role=u["role"],
        )
        db.add(new_user)
        db.commit()
        db.refresh(new_user)
        user_ids[u["role"]] = new_user.id
    else:
        print(f"{u['role'].value} user already exists: {u['email']}")
        user_ids[u["role"]] = existing.id

admin_id = user_ids.get(UserRole.ADMIN)

# ── Seed sample forecasts ─────────────────────────────────────────────────────
sample_forecasts = [
    {"sku": "SKU-1001", "category": "Beverages", "channel": "Retail",
     "period": "2025-Q3", "forecasted_units": 11500, "historical_units": 10800},
    {"sku": "SKU-1001", "category": "Beverages", "channel": "Retail",
     "period": "2025-Q4", "forecasted_units": 13000, "historical_units": 12200},
    {"sku": "SKU-1001", "category": "Beverages", "channel": "Retail",
     "period": "2026-Q1", "forecasted_units": 15000, "historical_units": 12000},
    {"sku": "SKU-2005", "category": "Snacks",    "channel": "Wholesale",
     "period": "2025-Q3", "forecasted_units": 7800,  "historical_units": 8100},
    {"sku": "SKU-2005", "category": "Snacks",    "channel": "Wholesale",
     "period": "2025-Q4", "forecasted_units": 8200,  "historical_units": 8500},
    {"sku": "SKU-2005", "category": "Snacks",    "channel": "Wholesale",
     "period": "2026-Q1", "forecasted_units": 8500,  "historical_units": 9000},
    {"sku": "SKU-3010", "category": "Dairy",     "channel": "E-commerce",
     "period": "2025-Q3", "forecasted_units": 5200,  "historical_units": 4900},
    {"sku": "SKU-3010", "category": "Dairy",     "channel": "E-commerce",
     "period": "2025-Q4", "forecasted_units": 6100,  "historical_units": 5600},
    {"sku": "SKU-3010", "category": "Dairy",     "channel": "E-commerce",
     "period": "2026-Q1", "forecasted_units": 7300,  "historical_units": 6200},
]

for f in sample_forecasts:
    existing = db.query(ForecastRecord).filter(
        ForecastRecord.sku == f["sku"],
        ForecastRecord.period == f["period"]
    ).first()
    if not existing:
        record = ForecastRecord(created_by_id=admin_id, **f)
        db.add(record)

db.commit()
print("Database seeded successfully!")
db.close()
