from datetime import date
from sqlalchemy.orm import Session
from fastapi import HTTPException, status
from app.models.models import Leave, Employee, LeaveStatusEnum, LeaveTypeEnum

class LeaveService:
    @staticmethod
    def request_leave(db: Session, employee_id: int, type: LeaveTypeEnum, start_date: date, end_date: date) -> Leave:
        if start_date > end_date:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST, 
                detail="Başlanğıc tarixi bitiş tarixindən sonra ola bilməz."
            )
            
        days_count = (end_date - start_date).days + 1
        
        # Check leave balance for annual leave
        if type == LeaveTypeEnum.annual:
            employee = db.query(Employee).filter(Employee.id == employee_id).first()
            if not employee:
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND, 
                    detail="İşçi profili tapılmadı."
                )
                
            if employee.annual_leave_days < days_count:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST, 
                    detail=f"Kifayət qədər məzuniyyət gününüz yoxdur. Qalıq: {employee.annual_leave_days} gün."
                )
                
        leave = Leave(
            employee_id=employee_id,
            type=type,
            start_date=start_date,
            end_date=end_date,
            days_count=days_count,
            status=LeaveStatusEnum.pending
        )
        
        db.add(leave)
        db.commit()
        db.refresh(leave)
        return leave

    @staticmethod
    def approve_leave(db: Session, leave_id: int, approved_by: int) -> Leave:
        leave = db.query(Leave).filter(Leave.id == leave_id).first()
        if not leave:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND, 
                detail="Məzuniyyət müraciəti tapılmadı."
            )
            
        if leave.status != LeaveStatusEnum.pending:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST, 
                detail="Yalnız gözləmədə olan müraciətlər təsdiqlənə bilər."
            )
            
        # Deduct from employee balance if annual leave
        if leave.type == LeaveTypeEnum.annual:
            employee = db.query(Employee).filter(Employee.id == leave.employee_id).first()
            if employee:
                employee.annual_leave_days -= leave.days_count
                
        leave.status = LeaveStatusEnum.approved
        leave.approved_by = approved_by
        
        db.commit()
        db.refresh(leave)
        return leave

    @staticmethod
    def reject_leave(db: Session, leave_id: int, approved_by: int) -> Leave:
        leave = db.query(Leave).filter(Leave.id == leave_id).first()
        if not leave:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND, 
                detail="Məzuniyyət müraciəti tapılmadı."
            )
            
        if leave.status != LeaveStatusEnum.pending:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST, 
                detail="Yalnız gözləmədə olan müraciətlər rədd edilə bilər."
            )
            
        leave.status = LeaveStatusEnum.rejected
        leave.approved_by = approved_by
        
        db.commit()
        db.refresh(leave)
        return leave
