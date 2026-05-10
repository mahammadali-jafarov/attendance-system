from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
import datetime
from app.db.database import get_db
from app.models.models import User, AttendanceRecord, StatusEnum, RoleEnum
from app.schemas.schemas import AttendanceResponse
from app.routes.auth import get_current_user

router = APIRouter(prefix="/attendance", tags=["attendance"])

@router.post("/check-in", response_model=AttendanceResponse)
def check_in(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    today = datetime.date.today()
    record = db.query(AttendanceRecord).filter(
        AttendanceRecord.user_id == current_user.id,
        AttendanceRecord.date == today
    ).first()
    
    if record and record.check_in:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Already checked in today")
    
    now = datetime.datetime.now()
    target_time = now.replace(hour=9, minute=0, second=0, microsecond=0)
    status_enum = StatusEnum.late if now > target_time else StatusEnum.present
    
    if not record:
        new_record = AttendanceRecord(
            user_id=current_user.id,
            date=today,
            check_in=now,
            status=status_enum
        )
        db.add(new_record)
        db.commit()
        db.refresh(new_record)
        return new_record
    else:
        record.check_in = now
        record.status = status_enum
        db.commit()
        db.refresh(record)
        return record

@router.post("/check-out", response_model=AttendanceResponse)
def check_out(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    today = datetime.date.today()
    record = db.query(AttendanceRecord).filter(
        AttendanceRecord.user_id == current_user.id,
        AttendanceRecord.date == today
    ).first()
    
    if not record or not record.check_in:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Must check in first")
        
    if record.check_out:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Already checked out today")
        
    record.check_out = datetime.datetime.now()
    db.commit()
    db.refresh(record)
    return record

@router.get("/", response_model=List[AttendanceResponse])
def get_attendance_records(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    if current_user.role == RoleEnum.employee:
        return db.query(AttendanceRecord).filter(AttendanceRecord.user_id == current_user.id).all()
    elif current_user.role == RoleEnum.manager:
        return db.query(AttendanceRecord).join(User).filter(User.department_id == current_user.department_id).all()
    elif current_user.role == RoleEnum.admin:
        return db.query(AttendanceRecord).all()
