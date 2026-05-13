from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Any
from app.core.db import get_db
from app.core.security import verify_password, create_access_token
from app.models.user import User

router = APIRouter()

class TokenResponse(BaseModel):
    data: dict
    error: str | None = None
    status: int = 200

@router.post("/login", response_model=TokenResponse)
def login_access_token(db: Session = Depends(get_db), form_data: OAuth2PasswordRequestForm = Depends()) -> Any:
    user = db.query(User).filter(User.email == form_data.username).first()
    if not user or not verify_password(form_data.password, user.hashed_password):
        raise HTTPException(
            status_code=400,
            detail={"data": None, "error": "Incorrect email or password", "status": 400}
        )
    
    access_token = create_access_token(user.id, user.role.value)
    return {
        "data": {
            "access_token": access_token,
            "token_type": "bearer",
            "role": user.role.value
        },
        "status": 200
    }
