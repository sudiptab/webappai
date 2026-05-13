from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.core.db import get_db
from app.core.dependencies import require_role, get_current_user
from app.core.config import settings as app_settings
from app.core.security import get_password_hash
from app.models.user import User, UserRole
from app.schemas.settings import (
    LLMSettingsUpdate, UserCreate, SettingsResponse, UsersListResponse
)

router = APIRouter()

def admin_only(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    if current_user.role != UserRole.ADMIN:
        raise HTTPException(
            status_code=403,
            detail={"data": None, "error": "Admin access required", "status": 403}
        )
    return current_user

@router.get("/llm", response_model=SettingsResponse)
def get_llm_settings(current_user: User = Depends(admin_only)):
    return {
        "data": {
            "provider": app_settings.LLM_PROVIDER,
            "available_providers": ["openai", "gemini"]
        },
        "status": 200
    }

@router.put("/llm", response_model=SettingsResponse)
def update_llm_settings(body: LLMSettingsUpdate, current_user: User = Depends(admin_only)):
    if body.provider not in ["openai", "gemini"]:
        raise HTTPException(
            status_code=400,
            detail={"data": None, "error": "Provider must be 'openai' or 'gemini'", "status": 400}
        )
    # Note: updating at runtime; persists until server restart
    app_settings.LLM_PROVIDER = body.provider
    return {
        "data": {"provider": app_settings.LLM_PROVIDER, "message": "LLM provider updated. Restart server to persist."},
        "status": 200
    }

@router.get("/users", response_model=UsersListResponse)
def list_users(db: Session = Depends(get_db), current_user: User = Depends(admin_only)):
    users = db.query(User).all()
    return {"data": users, "status": 200}

@router.post("/users", response_model=SettingsResponse)
def create_user(body: UserCreate, db: Session = Depends(get_db), current_user: User = Depends(admin_only)):
    existing = db.query(User).filter(User.email == body.email).first()
    if existing:
        raise HTTPException(
            status_code=400,
            detail={"data": None, "error": "Email already registered", "status": 400}
        )
    user = User(
        email=body.email,
        hashed_password=get_password_hash(body.password),
        role=body.role
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return {"data": {"id": user.id, "email": user.email, "role": user.role.value}, "status": 200}

@router.delete("/users/{user_id}", response_model=SettingsResponse)
def delete_user(user_id: str, db: Session = Depends(get_db), current_user: User = Depends(admin_only)):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail={"data": None, "error": "User not found", "status": 404})
    if user.id == current_user.id:
        raise HTTPException(status_code=400, detail={"data": None, "error": "Cannot delete your own account", "status": 400})
    db.delete(user)
    db.commit()
    return {"data": None, "status": 200}
