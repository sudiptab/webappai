import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

import sys
import os
sys.path.append(os.path.dirname(os.path.dirname(__file__)))

from main import app
from app.core.db import Base, get_db
from app.models.user import User, UserRole
from app.core.security import get_password_hash

SQLALCHEMY_DATABASE_URL = "sqlite:///./test.db"
engine = create_engine(SQLALCHEMY_DATABASE_URL, connect_args={"check_same_thread": False})
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base.metadata.create_all(bind=engine)

def override_get_db():
    try:
        db = TestingSessionLocal()
        yield db
    finally:
        db.close()

app.dependency_overrides[get_db] = override_get_db

client = TestClient(app)

@pytest.fixture(scope="module")
def setup_db():
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)
    db = TestingSessionLocal()
    
    # Create Admin
    admin = User(email="testadmin@example.com", hashed_password=get_password_hash("password"), role=UserRole.ADMIN)
    db.add(admin)
    
    # Create Viewer
    viewer = User(email="viewer@example.com", hashed_password=get_password_hash("password"), role=UserRole.VIEWER)
    db.add(viewer)
    
    db.commit()
    db.close()
    yield
    Base.metadata.drop_all(bind=engine)

@pytest.fixture
def admin_token(setup_db):
    response = client.post("/api/auth/login", data={"username": "testadmin@example.com", "password": "password"})
    return response.json()["data"]["access_token"]

@pytest.fixture
def viewer_token(setup_db):
    response = client.post("/api/auth/login", data={"username": "viewer@example.com", "password": "password"})
    return response.json()["data"]["access_token"]

def test_health_check():
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json() == {"status": "ok"}

def test_login_success(setup_db):
    response = client.post("/api/auth/login", data={"username": "testadmin@example.com", "password": "password"})
    assert response.status_code == 200
    assert "access_token" in response.json()["data"]
    assert response.json()["data"]["role"] == "ADMIN"

def test_login_fail(setup_db):
    response = client.post("/api/auth/login", data={"username": "testadmin@example.com", "password": "wrongpassword"})
    assert response.status_code == 400

def test_create_forecast_admin(admin_token):
    headers = {"Authorization": f"Bearer {admin_token}"}
    payload = {
        "sku": "TEST-SKU-1",
        "category": "TestCat",
        "channel": "Retail",
        "period": "2026-Q1",
        "forecasted_units": 100,
        "historical_units": 90,
        "external_factors": {}
    }
    response = client.post("/api/forecasts/", json=payload, headers=headers)
    assert response.status_code == 200
    assert response.json()["data"]["sku"] == "TEST-SKU-1"

def test_create_forecast_viewer_denied(viewer_token):
    headers = {"Authorization": f"Bearer {viewer_token}"}
    payload = {
        "sku": "TEST-SKU-2",
        "category": "TestCat",
        "channel": "Retail",
        "period": "2026-Q1",
        "forecasted_units": 100,
        "historical_units": 90
    }
    response = client.post("/api/forecasts/", json=payload, headers=headers)
    assert response.status_code == 403

def test_list_forecasts(admin_token):
    headers = {"Authorization": f"Bearer {admin_token}"}
    response = client.get("/api/forecasts/", headers=headers)
    assert response.status_code == 200
    assert len(response.json()["data"]) >= 1

def test_dashboard_kpis(admin_token):
    headers = {"Authorization": f"Bearer {admin_token}"}
    response = client.get("/api/dashboard/kpis", headers=headers)
    assert response.status_code == 200
    assert "kpis" in response.json()["data"]
    assert "total_skus" in response.json()["data"]["kpis"]
