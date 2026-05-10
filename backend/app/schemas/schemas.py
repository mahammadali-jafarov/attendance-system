from pydantic import BaseModel, EmailStr
from typing import Optional, List
import datetime
from app.models.models import RoleEnum, StatusEnum

# -- Department Schemas --
class DepartmentBase(BaseModel):
    name: str

class DepartmentCreate(DepartmentBase):
    pass

class DepartmentResponse(DepartmentBase):
    id: int
    class Config:
        from_attributes = True

# -- User Schemas --
class UserBase(BaseModel):
    email: EmailStr
    full_name: str
    role: RoleEnum
    department_id: Optional[int] = None

class UserCreate(UserBase):
    password: str

class UserResponse(UserBase):
    id: int
    department: Optional[DepartmentResponse] = None
    class Config:
        from_attributes = True

# -- Attendance Schemas --
class AttendanceBase(BaseModel):
    user_id: int
    date: datetime.date
    check_in: Optional[datetime.datetime] = None
    check_out: Optional[datetime.datetime] = None
    status: Optional[StatusEnum] = None

class AttendanceCreate(BaseModel):
    pass # Managed by the system, check-in creates, check-out updates

class AttendanceResponse(AttendanceBase):
    id: int
    class Config:
        from_attributes = True

# -- Auth Schemas --
class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    email: Optional[str] = None
