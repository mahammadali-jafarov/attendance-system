from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from app.db.database import get_db
from app.models.models import Employee, User, RoleEnum
from app.schemas.schemas import EmployeeResponse, EmployeeCreate, EmployeeBase
from app.core.security import get_current_user, require_admin, require_manager, get_password_hash

router = APIRouter(prefix="/employees", tags=["employees"])

@router.get("/", response_model=List[EmployeeResponse])
def get_employees(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_manager)
):
    """Bütün işçilərin siyahısı (Admin və ya Manager üçün)"""
    if current_user.role == RoleEnum.admin:
        return db.query(Employee).all()
    else: # manager - yalnız öz şöbəsi
        return db.query(Employee).filter(Employee.department_id == current_user.managed_department[0].id if current_user.managed_department else None).all()


@router.post("/", response_model=EmployeeResponse, dependencies=[Depends(require_admin)])
def create_employee(employee_in: EmployeeCreate, db: Session = Depends(get_db)):
    """Yeni işçi və eyni zamanda user hesabı yaradır"""
    # Öncə user yoxlanılır
    existing_user = db.query(User).filter(User.email == employee_in.email).first()
    if existing_user:
        raise HTTPException(status_code=400, detail="Email already registered")
        
    new_user = User(
        email=employee_in.email,
        hashed_password=get_password_hash(employee_in.password),
        role=employee_in.role
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    
    new_employee = Employee(
        user_id=new_user.id,
        full_name=employee_in.full_name,
        position=employee_in.position,
        department_id=employee_in.department_id,
        work_start_time=employee_in.work_start_time,
        annual_leave_days=employee_in.annual_leave_days
    )
    db.add(new_employee)
    db.commit()
    db.refresh(new_employee)
    
    return new_employee


@router.get("/{employee_id}", response_model=EmployeeResponse)
def get_employee(
    employee_id: int, 
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    emp = db.query(Employee).filter(Employee.id == employee_id).first()
    if not emp:
        raise HTTPException(status_code=404, detail="Employee not found")
        
    if current_user.role == RoleEnum.employee and emp.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorized to view other profiles")
        
    return emp


@router.put("/{employee_id}", response_model=EmployeeResponse, dependencies=[Depends(require_admin)])
def update_employee(employee_id: int, employee_in: EmployeeBase, db: Session = Depends(get_db)):
    emp = db.query(Employee).filter(Employee.id == employee_id).first()
    if not emp:
        raise HTTPException(status_code=404, detail="Employee not found")
        
    emp.full_name = employee_in.full_name
    emp.position = employee_in.position
    emp.department_id = employee_in.department_id
    emp.work_start_time = employee_in.work_start_time
    emp.annual_leave_days = employee_in.annual_leave_days
    
    db.commit()
    db.refresh(emp)
    return emp
