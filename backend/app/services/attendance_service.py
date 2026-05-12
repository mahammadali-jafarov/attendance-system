from datetime import datetime, date, timezone, timedelta
from sqlalchemy.orm import Session
from fastapi import HTTPException, status
from app.models.models import AttendanceRecord, Employee, StatusEnum
from app.core.config import settings

class AttendanceService:
    @staticmethod
    def check_in(db: Session, employee_id: int) -> AttendanceRecord:
        today = date.today()
        
        # Check if already checked in
        existing_record = db.query(AttendanceRecord).filter(
            AttendanceRecord.employee_id == employee_id,
            AttendanceRecord.date == today
        ).first()
        
        if existing_record and existing_record.check_in:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST, 
                detail="Artıq bu gün üçün giriş qeydə alınıb."
            )
            
        # Get employee profile to check work_start_time
        employee = db.query(Employee).filter(Employee.id == employee_id).first()
        if not employee:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND, 
                detail="İşçi profili tapılmadı."
            )
            
        now = datetime.now(timezone.utc)
        
        # Determine target start time (default from settings if not specific to employee)
        # Note: employee.work_start_time is a time object, we need to combine it with today's date
        if employee.work_start_time:
            target_time = datetime.combine(today, employee.work_start_time).replace(tzinfo=timezone.utc)
        else:
            target_time = datetime.combine(today, datetime.min.time()).replace(
                hour=settings.WORK_START_HOUR, minute=0, second=0, microsecond=0, tzinfo=timezone.utc
            )
            
        # Calculate late minutes
        late_minutes = 0
        status_enum = StatusEnum.present
        
        if now > target_time:
            diff = now - target_time
            late_minutes = int(diff.total_seconds() // 60)
            if late_minutes > settings.LATE_THRESHOLD_MINUTES:
                status_enum = StatusEnum.late
                
        if not existing_record:
            record = AttendanceRecord(
                employee_id=employee_id,
                date=today,
                check_in=now,
                status=status_enum,
                late_minutes=late_minutes
            )
            db.add(record)
        else:
            record = existing_record
            record.check_in = now
            record.status = status_enum
            record.late_minutes = late_minutes
            
        db.commit()
        db.refresh(record)
        return record

    @staticmethod
    def check_out(db: Session, employee_id: int) -> AttendanceRecord:
        today = date.today()
        
        record = db.query(AttendanceRecord).filter(
            AttendanceRecord.employee_id == employee_id,
            AttendanceRecord.date == today
        ).first()
        
        if not record or not record.check_in:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST, 
                detail="Giriş etmədən çıxış etmək olmaz."
            )
            
        if record.check_out:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST, 
                detail="Artıq çıxış qeydə alınıb."
            )
            
        now = datetime.now(timezone.utc)
        record.check_out = now
        
        # Calculate work hours
        diff = now - record.check_in
        record.work_hours = round(diff.total_seconds() / 3600, 2)
        
        db.commit()
        db.refresh(record)
        return record

    @staticmethod
    def get_today_records(db: Session, department_id: int = None):
        today = date.today()
        query = db.query(AttendanceRecord).filter(AttendanceRecord.date == today)
        
        if department_id:
            query = query.join(Employee).filter(Employee.department_id == department_id)
            
        return query.all()
