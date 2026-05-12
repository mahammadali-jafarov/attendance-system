from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from app.db.database import get_db
from app.models.models import User, Employee, RoleEnum
from app.schemas.schemas import EmployeeCreate, EmployeeResponse
from app.core.security import get_current_user, require_manager, get_password_hash

router = APIRouter(prefix="/users", tags=["users"])


@router.post("/", response_model=EmployeeResponse)
def create_user(
    emp: EmployeeCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_manager),
):
    """Yeni işçi yarat — user + employee bir tranzaksiyada."""
    db_user = db.query(User).filter(User.email == emp.email).first()
    if db_user:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Email already registered")

    hashed_password = get_password_hash(emp.password)
    new_user = User(
        email=emp.email,
        hashed_password=hashed_password,
        role=emp.role,
    )
    db.add(new_user)
    db.flush()

    new_employee = Employee(
        user_id=new_user.id,
        full_name=emp.full_name,
        position=emp.position,
        department_id=emp.department_id,
        work_start_time=emp.work_start_time,
        annual_leave_days=emp.annual_leave_days,
    )
    db.add(new_employee)
    db.commit()
    db.refresh(new_employee)
    return new_employee


@router.get("/", response_model=List[EmployeeResponse])
def get_users(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_manager),
):
    """İşçilərin siyahısı — admin hamısını, manager öz şöbəsini görür."""
    if current_user.role == RoleEnum.admin:
        return db.query(Employee).all()

    # Manager: yalnız öz şöbəsinin işçiləri
    dept_id = None
    if current_user.employee_profile:
        dept_id = current_user.employee_profile.department_id
    return db.query(Employee).filter(Employee.department_id == dept_id).all()
