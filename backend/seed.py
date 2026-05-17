import os
import random
from datetime import datetime, timedelta, time, timezone
from faker import Faker
from supabase import create_client, Client
from passlib.context import CryptContext
from dotenv import load_dotenv

load_dotenv()

# Parolların eyni formatda (FastAPI tərəfində uyğun) hashlanməsi üçün passlib
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

def get_password_hash(password: str) -> str:
    return pwd_context.hash(password)

def seed_database():
    url = os.getenv("SUPABASE_URL")
    key = os.getenv("SUPABASE_KEY")
    
    if not url or not key:
        print("Xəta: .env faylında SUPABASE_URL və ya SUPABASE_KEY tapılmadı.")
        print("Zəhmət olmasa bu dəyərləri .env faylına əlavə edib yenidən yoxlayın.")
        return
        
    print("Supabase-ə qoşulur...")
    supabase: Client = create_client(url, key)
    fake = Faker('az_AZ')
    
    print("Mövcud məlumatlar təmizlənir...")
    # Xəbərdarlıq: Bu metod cədvəllərdəki RLS icazələrindən və foreign key-lərdən asılıdır.
    # Uğurlu təmizləmə üçün cədvəllərdə düzgün RLS aktiv və Service Role Key olmalıdır.
    try:
        supabase.table("attendance_records").delete().neq("id", 0).execute()
        supabase.table("leaves").delete().neq("id", 0).execute()
        supabase.table("shifts").delete().neq("id", 0).execute()
        supabase.table("employees").delete().neq("id", 0).execute()
        supabase.table("departments").delete().neq("id", 0).execute()
        supabase.table("users").delete().neq("id", 0).execute()
    except Exception as e:
        print(f"Köhnə məlumatları silərkən xəta: {e}")
        print("Davam edirik (Məlumatlar artıq silinmiş ola bilər və ya icazə problemi var)...")

    print("1. Şöbələr (departments) yaradılır...")
    departments_data = [
        {"name": "IT"},
        {"name": "HR"},
        {"name": "Maliyyə"},
        {"name": "Satış"}
    ]
    
    dept_response = supabase.table("departments").insert(departments_data).execute()
    inserted_depts = dept_response.data
    dept_ids = {dept['name']: dept['id'] for dept in inserted_depts}
    
    print("2. İstifadəçilər (users) yaradılır...")
    users_data = []
    
    # 1 Admin
    admin_email = "admin@example.com"
    static_password = "testPass123!"
    hashed_pass = get_password_hash(static_password)
    
    users_data.append({
        "email": admin_email,
        "hashed_password": hashed_pass,
        "role": "admin"
    })
    
    # 10 İşçi (Employee)
    employee_emails = []
    for _ in range(10):
        # Unikal e-poçt yaratmaq üçün fake.unique istifadə edirik
        email = fake.unique.email()
        employee_emails.append(email)
        users_data.append({
            "email": email,
            "hashed_password": hashed_pass,
            "role": "employee"
        })
        
    user_response = supabase.table("users").insert(users_data).execute()
    inserted_users = user_response.data
    
    # İndi yaranmış istifadəçiləri admin və employee olaraq ayıraq
    admin_user = next(u for u in inserted_users if u['email'] == admin_email)
    normal_users = [u for u in inserted_users if u['email'] in employee_emails]

    print("3. İşçilər (employees) yaradılır...")
    employees_data = []
    
    # Admin üçün işçi profili
    employees_data.append({
        "user_id": admin_user["id"],
        "department_id": dept_ids["IT"],
        "full_name": "Admin İstifadəçi",
        "position": "Sistem Administratoru",
        "work_start_time": "09:00:00",
        "annual_leave_days": 30
    })
    
    # Qalan 10 işçi üçün profil
    positions = ["Software Engineer", "HR Specialist", "Accountant", "Sales Representative", "Data Analyst", "Manager"]
    for idx, u in enumerate(normal_users):
        dept_name = random.choice(list(dept_ids.keys()))
        employees_data.append({
            "user_id": u["id"],
            "department_id": dept_ids[dept_name],
            "full_name": f"{fake.first_name()} {fake.last_name()}",
            "position": random.choice(positions),
            "work_start_time": "09:00:00",
            "annual_leave_days": 21
        })
        
    emp_response = supabase.table("employees").insert(employees_data).execute()
    inserted_employees = emp_response.data

    print("4. Davamiyyət (attendance_records) məlumatları yaradılır...")
    attendance_data = []
    today = datetime.now(timezone.utc).date()
    
    # Yalnız test etmək istədiyimiz ilk 5 işçi üçün məlumat yaradaq ki, DB limitlərini aşmayaq
    test_employees = inserted_employees[:5]
    
    for emp in test_employees:
        # Son 30 gün
        for i in range(30):
            current_date = today - timedelta(days=i)
            # Yalnız həftəiçi günlər (Bazar ertəsi - Cümə)
            if current_date.weekday() >= 5:
                continue
                
            rand_status = random.random()
            status = "present"
            note = "Normal iş günü"
            
            # check_in və check_out ISO 8601 formatında string kimi verilməlidir
            if rand_status < 0.8: # 80% vaxtında
                check_in_dt = datetime.combine(current_date, time(random.randint(8, 8), random.randint(30, 59))).replace(tzinfo=timezone.utc)
                check_out_dt = datetime.combine(current_date, time(random.randint(18, 19), random.randint(0, 30))).replace(tzinfo=timezone.utc)
                late_mins = 0
            elif rand_status < 0.95: # 15% gecikmə
                check_in_dt = datetime.combine(current_date, time(9, random.randint(5, 45))).replace(tzinfo=timezone.utc)
                check_out_dt = datetime.combine(current_date, time(random.randint(18, 19), random.randint(0, 30))).replace(tzinfo=timezone.utc)
                late_mins = check_in_dt.minute
                status = "late"
                note = "Gecikmə"
            else: # 5% absent
                attendance_data.append({
                    "employee_id": emp["id"],
                    "date": current_date.isoformat(),
                    "status": "absent",
                    "note": "İşə gəlməyib"
                })
                continue

            work_hours = round((check_out_dt - check_in_dt).total_seconds() / 3600, 2)
            
            attendance_data.append({
                "employee_id": emp["id"],
                "date": current_date.isoformat(),
                "check_in": check_in_dt.isoformat(),
                "check_out": check_out_dt.isoformat(),
                "status": status,
                "late_minutes": late_mins,
                "work_hours": work_hours,
                "note": note
            })
            
    # Supabase API bir dəfəyə maksimum müəyyən miqdarda obyekt qəbul edir,
    # amma 100-200 rekord problem yaratmamalıdır. Ehtiyat üçün hissələrə bölmək də olar.
    batch_size = 50
    for i in range(0, len(attendance_data), batch_size):
        batch = attendance_data[i:i+batch_size]
        supabase.table("attendance_records").insert(batch).execute()

    print("Toxum (seed) məlumatları uğurla Supabase-ə əlavə edildi!")
    
    print("\n--- TEST HESABLARI ---")
    print("Admin hesabı:")
    print(f"E-poçt: {admin_email}")
    print(f"Şifrə: {static_password}")
    print("\nİşçi hesabı:")
    if normal_users:
        print(f"E-poçt: {normal_users[0]['email']}")
        print(f"Şifrə: {static_password}")
    print("----------------------\n")


if __name__ == "__main__":
    seed_database()
