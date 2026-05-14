from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from app.db.database import get_db
from app.models.models import User, RoleEnum, Leave
from app.schemas.schemas import LeaveCreate, LeaveResponse
from app.services.leave_service import LeaveService
from app.core.security import get_current_user, require_manager

router = APIRouter(prefix="/leaves", tags=["leaves"])

@router.post("/", response_model=LeaveResponse)
def request_leave(
    leave_in: LeaveCreate, 
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if not current_user.employee_profile:
        raise HTTPException(status_code=400, detail="Employee profile not found")
        
    return LeaveService.request_leave(
        db=db,
        employee_id=current_user.employee_profile.id,
        type=leave_in.type,
        start_date=leave_in.start_date,
        end_date=leave_in.end_date
    )

@router.get("/", response_model=List[LeaveResponse])
def get_leaves(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if current_user.role == RoleEnum.admin:
        return db.query(Leave).all()
    elif current_user.role == RoleEnum.manager:
        if not current_user.managed_department:
            return []
        dept_id = current_user.managed_department[0].id
        return db.query(Leave).join(Leave.employee).filter(Leave.employee.has(department_id=dept_id)).all()
    else:
        if not current_user.employee_profile:
            return []
        return db.query(Leave).filter(Leave.employee_id == current_user.employee_profile.id).all()

@router.put("/{leave_id}/approve", response_model=LeaveResponse)
def approve_leave(
    leave_id: int, 
    db: Session = Depends(get_db),
    current_user: User = Depends(require_manager)
):
    return LeaveService.approve_leave(db=db, leave_id=leave_id, approved_by=current_user.id)

@router.put("/{leave_id}/reject", response_model=LeaveResponse)
def reject_leave(
    leave_id: int, 
    db: Session = Depends(get_db),
    current_user: User = Depends(require_manager)
):
    return LeaveService.reject_leave(db=db, leave_id=leave_id, approved_by=current_user.id)
