from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from app.db.database import get_db
from app.models.models import User, Employee, AttendanceRecord, RoleEnum
from app.schemas.schemas import AttendanceResponse
from app.core.security import get_current_user
from app.services.attendance_service import AttendanceService
from app.core.websocket import manager

router = APIRouter(prefix="/attendance", tags=["attendance"])


def _get_employee(user: User, db: Session) -> Employee:
    """Cari istifadəçinin employee profilini tap."""
    emp = db.query(Employee).filter(Employee.user_id == user.id).first()
    if not emp:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Employee profile not found")
    return emp


@router.post("/check-in", response_model=AttendanceResponse)
async def check_in(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    emp = _get_employee(current_user, db)
    record = AttendanceService.check_in(db=db, employee_id=emp.id)
    
    # Broadcast to websocket
    await manager.broadcast({
        "type": "check_in",
        "employee_id": emp.id,
        "employee_name": emp.full_name,
        "time": record.check_in.isoformat(),
        "status": record.status.value,
        "late_minutes": record.late_minutes
    })
    
    return record


@router.post("/check-out", response_model=AttendanceResponse)
async def check_out(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    emp = _get_employee(current_user, db)
    record = AttendanceService.check_out(db=db, employee_id=emp.id)
    
    # Broadcast to websocket
    await manager.broadcast({
        "type": "check_out",
        "employee_id": emp.id,
        "employee_name": emp.full_name,
        "time": record.check_out.isoformat(),
        "work_hours": record.work_hours
    })
    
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
