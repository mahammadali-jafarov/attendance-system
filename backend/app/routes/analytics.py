from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func
from datetime import date
from app.db.database import get_db
from app.models.models import AttendanceRecord, StatusEnum, Employee
from app.core.security import require_manager, User, RoleEnum

router = APIRouter(prefix="/analytics", tags=["analytics"])

@router.get("/summary")
def get_dashboard_summary(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_manager)
):
    today = date.today()
    
    # Base query for today's attendance
    query = db.query(
        AttendanceRecord.status, 
        func.count(AttendanceRecord.id).label('count')
    ).filter(AttendanceRecord.date == today)
    
    # For manager, filter by their department
    if current_user.role == RoleEnum.manager:
        if current_user.managed_department:
            dept_id = current_user.managed_department[0].id
            query = query.join(Employee).filter(Employee.department_id == dept_id)
        else:
            query = query.filter(AttendanceRecord.id == -1) # return empty if manager has no department
            
    results = query.group_by(AttendanceRecord.status).all()
    
    summary = {
        "present": 0,
        "late": 0,
        "absent": 0 # This will need a bit more logic to count employees without records
    }
    
    for r in results:
        summary[r.status.value] = r.count
        
    return summary
