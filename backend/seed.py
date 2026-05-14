import sys
import os

# Əsas qovluğu system path-ə əlavə edirik ki, app modullarını tapa bilsin
sys.path.insert(0, os.path.abspath(os.path.dirname(__file__)))

from sqlalchemy.orm import Session
from app.db.database import SessionLocal
from app.models.models import User, RoleEnum, Employee, Department
from app.core.security import get_password_hash

def seed_db():
    db = SessionLocal()
    try:
        # Check if admin already exists
        admin = db.query(User).filter(User.email == "admin@davamiyyet.az").first()
        if not admin:
            print("Admin istifadəçisi yaradılır...")
            admin = User(
                email="admin@davamiyyet.az",
                hashed_password=get_password_hash("admin123"),
                role=RoleEnum.admin
            )
            db.add(admin)
            db.commit()
            db.refresh(admin)
            
            # Admin üçün Employee profili yaradaq
            admin_emp = Employee(
                user_id=admin.id,
                full_name="Baş Administrator",
                position="Sistem İdarəçisi",
            )
            db.add(admin_emp)
            db.commit()
            print("✅ Admin yaradıldı: admin@davamiyyet.az | Parol: admin123")
        else:
            print("✅ Admin artıq mövcuddur: admin@davamiyyet.az | Parol: admin123")
            
        # Şöbə yaratmaq
        dept = db.query(Department).filter(Department.name == "IT Şöbəsi").first()
        if not dept:
            dept = Department(name="IT Şöbəsi")
            db.add(dept)
            db.commit()
            db.refresh(dept)
            
        # Manager yaratmaq
        manager = db.query(User).filter(User.email == "manager@davamiyyet.az").first()
        if not manager:
            manager = User(
                email="manager@davamiyyet.az",
                hashed_password=get_password_hash("manager123"),
                role=RoleEnum.manager
            )
            db.add(manager)
            db.commit()
            db.refresh(manager)
            
            manager_emp = Employee(
                user_id=manager.id,
                department_id=dept.id,
                full_name="Şöbə Müdiri",
                position="IT Menecer",
            )
            db.add(manager_emp)
            
            # Meneceri şöbəyə təyin etmək
            dept.manager_id = manager.id
            db.commit()
            print("✅ Menecer yaradıldı: manager@davamiyyet.az | Parol: manager123")

        # İşçi yaratmaq
        employee = db.query(User).filter(User.email == "ishci@davamiyyet.az").first()
        if not employee:
            employee = User(
                email="ishci@davamiyyet.az",
                hashed_password=get_password_hash("ishci123"),
                role=RoleEnum.employee
            )
            db.add(employee)
            db.commit()
            db.refresh(employee)
            
            emp_profile = Employee(
                user_id=employee.id,
                department_id=dept.id,
                full_name="Test İşçisi",
                position="Proqramçı",
            )
            db.add(emp_profile)
            db.commit()
            print("✅ İşçi yaradıldı: ishci@davamiyyet.az | Parol: ishci123")

    except Exception as e:
        print(f"Xəta baş verdi: {e}")
    finally:
        db.close()

if __name__ == "__main__":
    seed_db()
