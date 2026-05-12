from pydantic import BaseModel, EmailStr
from typing import Optional
import datetime
from app.models.models import RoleEnum, StatusEnum, LeaveTypeEnum, LeaveStatusEnum


# ── Department ────────────────────────────────
class DepartmentBase(BaseModel):
    name: str

class DepartmentCreate(DepartmentBase):
    pass

class DepartmentResponse(DepartmentBase):
    id: int
    manager_id: Optional[int] = None
    created_at: Optional[datetime.datetime] = None
    class Config:
        from_attributes = True


# ── User (auth only) ─────────────────────────
class UserBase(BaseModel):
    email: EmailStr
    role: RoleEnum

class UserCreate(UserBase):
    password: str

class UserResponse(UserBase):
    id: int
    created_at: Optional[datetime.datetime] = None
    class Config:
        from_attributes = True


# ── Employee (profil) ─────────────────────────
class EmployeeBase(BaseModel):
    full_name: str
    position: Optional[str] = None
    department_id: Optional[int] = None
    work_start_time: Optional[datetime.time] = None
    annual_leave_days: int = 21

class EmployeeCreate(EmployeeBase):
    email: EmailStr
    password: str
    role: RoleEnum = RoleEnum.employee

class EmployeeResponse(EmployeeBase):
    id: int
    user_id: int
    department: Optional[DepartmentResponse] = None
    class Config:
        from_attributes = True


# ── Attendance ────────────────────────────────
class AttendanceBase(BaseModel):
    employee_id: int
    date: datetime.date
    check_in: Optional[datetime.datetime] = None
    check_out: Optional[datetime.datetime] = None
    status: Optional[StatusEnum] = None
    late_minutes: int = 0
    work_hours: Optional[float] = None
    note: Optional[str] = None

class AttendanceCreate(BaseModel):
    pass  # Managed by the system, check-in creates, check-out updates

class AttendanceResponse(AttendanceBase):
    id: int
    class Config:
        from_attributes = True


# ── Leave (məzuniyyət) ───────────────────────
class LeaveBase(BaseModel):
    type: LeaveTypeEnum
    start_date: datetime.date
    end_date: datetime.date
    days_count: int

class LeaveCreate(LeaveBase):
    pass

class LeaveResponse(LeaveBase):
    id: int
    employee_id: int
    status: LeaveStatusEnum
    approved_by: Optional[int] = None
    class Config:
        from_attributes = True


# ── Shift (iş növbəsi) ───────────────────────
class ShiftBase(BaseModel):
    name: str
    department_id: int
    start_time: datetime.time
    end_time: datetime.time
    late_threshold_minutes: int = 10

class ShiftCreate(ShiftBase):
    pass

class ShiftResponse(ShiftBase):
    id: int
    class Config:
        from_attributes = True


# ── Auth ──────────────────────────────────────
class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    user_id: Optional[int] = None
    role: Optional[str] = None
