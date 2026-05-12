from sqlalchemy import Column, Integer, String, ForeignKey, Date, DateTime, Enum, Float, Time
from sqlalchemy.orm import relationship
from app.db.database import Base
import enum
from datetime import datetime, timezone


class RoleEnum(str, enum.Enum):
    admin = "admin"
    manager = "manager"
    employee = "employee"


class StatusEnum(str, enum.Enum):
    present = "present"
    late = "late"
    absent = "absent"


class LeaveTypeEnum(str, enum.Enum):
    annual = "annual"
    sick = "sick"
    unauthorized = "unauthorized"


class LeaveStatusEnum(str, enum.Enum):
    pending = "pending"
    approved = "approved"
    rejected = "rejected"


# ──────────────────────────────────────────────
# 1. Department
# ──────────────────────────────────────────────
class Department(Base):
    __tablename__ = "departments"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, unique=True, index=True)
    manager_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    created_at = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))

    manager = relationship("User", back_populates="managed_department", foreign_keys=[manager_id])
    employees = relationship("Employee", back_populates="department")
    shifts = relationship("Shift", back_populates="department")


# ──────────────────────────────────────────────
# 2. User  (yalnız auth məlumatları)
# ──────────────────────────────────────────────
class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True)
    hashed_password = Column(String)
    role = Column(Enum(RoleEnum), default=RoleEnum.employee)
    created_at = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))

    managed_department = relationship("Department", back_populates="manager", foreign_keys="Department.manager_id")
    employee_profile = relationship("Employee", back_populates="user", uselist=False)


# ──────────────────────────────────────────────
# 3. Employee  (profil + şöbə + iş saatı)
# ──────────────────────────────────────────────
class Employee(Base):
    __tablename__ = "employees"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), unique=True)
    department_id = Column(Integer, ForeignKey("departments.id"), nullable=True)
    full_name = Column(String, nullable=False)
    position = Column(String, nullable=True)
    work_start_time = Column(Time, nullable=True)
    annual_leave_days = Column(Integer, default=21)
    photo_path = Column(String, nullable=True)

    user = relationship("User", back_populates="employee_profile")
    department = relationship("Department", back_populates="employees")
    attendance_records = relationship("AttendanceRecord", back_populates="employee")
    leaves = relationship("Leave", back_populates="employee")


# ──────────────────────────────────────────────
# 4. AttendanceRecord
# ──────────────────────────────────────────────
class AttendanceRecord(Base):
    __tablename__ = "attendance_records"

    id = Column(Integer, primary_key=True, index=True)
    employee_id = Column(Integer, ForeignKey("employees.id"))
    date = Column(Date, nullable=False)
    check_in = Column(DateTime(timezone=True), nullable=True)
    check_out = Column(DateTime(timezone=True), nullable=True)
    status = Column(Enum(StatusEnum), nullable=True)
    late_minutes = Column(Integer, default=0)
    work_hours = Column(Float, nullable=True)
    note = Column(String, nullable=True)

    employee = relationship("Employee", back_populates="attendance_records")


# ──────────────────────────────────────────────
# 5. Leave  (məzuniyyət)
# ──────────────────────────────────────────────
class Leave(Base):
    __tablename__ = "leaves"

    id = Column(Integer, primary_key=True, index=True)
    employee_id = Column(Integer, ForeignKey("employees.id"))
    type = Column(Enum(LeaveTypeEnum), nullable=False)
    start_date = Column(Date, nullable=False)
    end_date = Column(Date, nullable=False)
    days_count = Column(Integer, nullable=False)
    status = Column(Enum(LeaveStatusEnum), default=LeaveStatusEnum.pending)
    approved_by = Column(Integer, ForeignKey("users.id"), nullable=True)

    employee = relationship("Employee", back_populates="leaves")
    approver = relationship("User", foreign_keys=[approved_by])


# ──────────────────────────────────────────────
# 6. Shift  (iş növbəsi)
# ──────────────────────────────────────────────
class Shift(Base):
    __tablename__ = "shifts"

    id = Column(Integer, primary_key=True, index=True)
    department_id = Column(Integer, ForeignKey("departments.id"))
    name = Column(String, nullable=False)
    start_time = Column(Time, nullable=False)
    end_time = Column(Time, nullable=False)
    late_threshold_minutes = Column(Integer, default=10)

    department = relationship("Department", back_populates="shifts")
