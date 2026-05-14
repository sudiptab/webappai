from pydantic import BaseModel, ConfigDict
from typing import Optional, List
from app.models.user import UserRole


class UserCreate(BaseModel):
    email: str
    password: str
    role: UserRole = UserRole.VIEWER


class UserUpdate(BaseModel):
    role: Optional[UserRole] = None
    password: Optional[str] = None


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
