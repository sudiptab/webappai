from pydantic import BaseModel, ConfigDict, EmailStr
from typing import Optional, List
from app.models.user import UserRole

class LLMSettingsUpdate(BaseModel):
    provider: str  # "openai" or "gemini"

class UserCreate(BaseModel):
    email: str
    password: str
    role: UserRole = UserRole.VIEWER

class UserOut(BaseModel):
    id: str
    email: str
    role: UserRole
    model_config = ConfigDict(from_attributes=True)

class SettingsResponse(BaseModel):
    data: Optional[dict] = None
    error: Optional[str] = None
    status: int = 200

class UsersListResponse(BaseModel):
    data: Optional[List[UserOut]] = None
    error: Optional[str] = None
    status: int = 200
