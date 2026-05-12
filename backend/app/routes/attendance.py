from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from datetime import datetime, timezone, date
from app.db.database import get_db
from app.models.models import User, Employee, AttendanceRecord, StatusEnum, RoleEnum
from app.schemas.schemas import AttendanceResponse
from app.core.security import get_current_user
from app.core.config import settings

router = APIRouter(prefix="/attendance", tags=["attendance"])


def _get_employee(user: User, db: Session) -> Employee:
    """Cari istifadəçinin employee profilini tap."""
    emp = db.query(Employee).filter(Employee.user_id == user.id).first()
    if not emp:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Employee profile not found")
    return emp


@router.post("/check-in", response_model=AttendanceResponse)
def check_in(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    emp = _get_employee(current_user, db)
    today = date.today()

    record = db.query(AttendanceRecord).filter(
        AttendanceRecord.employee_id == emp.id,
        AttendanceRecord.date == today,
    ).first()

    if record and record.check_in:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Already checked in today")

    now = datetime.now(timezone.utc)
    target_time = now.replace(hour=settings.WORK_START_HOUR, minute=0, second=0, microsecond=0)
    status_enum = StatusEnum.late if now > target_time else StatusEnum.present
    late_minutes = max(0, int((now - target_time).total_seconds() // 60)) if now > target_time else 0

    if not record:
        new_record = AttendanceRecord(
            employee_id=emp.id,
            date=today,
            check_in=now,
            status=status_enum,
            late_minutes=late_minutes,
        )
        db.add(new_record)
        db.commit()
        db.refresh(new_record)
        return new_record
    else:
        record.check_in = now
        record.status = status_enum
        record.late_minutes = late_minutes
        db.commit()
        db.refresh(record)
        return record


@router.post("/check-out", response_model=AttendanceResponse)
def check_out(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    emp = _get_employee(current_user, db)
    today = date.today()

    record = db.query(AttendanceRecord).filter(
        AttendanceRecord.employee_id == emp.id,
        AttendanceRecord.date == today,
    ).first()

    if not record or not record.check_in:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Must check in first")
    if record.check_out:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Already checked out today")

    now = datetime.now(timezone.utc)
    record.check_out = now
    record.work_hours = round((now - record.check_in).total_seconds() / 3600, 2)
    db.commit()
    db.refresh(record)
    return record


@router.get("/", response_model=List[AttendanceResponse])
def get_attendance_records(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    if current_user.role == RoleEnum.employee:
        emp = _get_employee(current_user, db)
        return db.query(AttendanceRecord).filter(AttendanceRecord.employee_id == emp.id).all()
    elif current_user.role == RoleEnum.manager:
        emp = _get_employee(current_user, db)
        dept_id = emp.department_id
        return (
            db.query(AttendanceRecord)
            .join(Employee)
            .filter(Employee.department_id == dept_id)
            .all()
        )
    else:  # admin
        return db.query(AttendanceRecord).all()
