# Arxitektura və Dizayn

## Qovluq Strukturu

Layihə iki əsas hissədən ibarətdir: `backend` və `frontend`.

```text
Davamiyyet Sistemi/
├── backend/
│   ├── app/
│   │   ├── main.py          # FastAPI tətbiqinin giriş nöqtəsi
│   │   ├── core/            # Təhlükəsizlik, JWT və config (.env)
│   │   ├── db/              # Database əlaqəsi və session
│   │   ├── models/          # SQLAlchemy modelləri
│   │   ├── schemas/         # Pydantic (Request/Response) sxemləri
│   │   └── routes/          # API endpoint-ləri (CRUD)
│   ├── alembic/             # Miqrasiyalar
│   └── requirements.txt     # Python asılılıqları
├── frontend/
│   ├── src/
│   │   ├── components/      # UI komponentlər
│   │   ├── pages/           # Səhifələr (Login, Dashboard, və s.)
│   │   ├── services/        # Axios və API call-lar
│   │   ├── context/         # AuthContext
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js
└── README.md
```

## Verilənlər Bazası Sxemi (ERD)

**Cədvəllər:**
1. `departments`
   - `id` (PK)
   - `name` (String)

2. `users`
   - `id` (PK)
   - `email` (String, Unique)
   - `hashed_password` (String)
   - `role` (Enum: admin, manager, employee)
   - `full_name` (String)
   - `department_id` (FK -> departments.id, ola bilər null admin üçün)

3. `attendance_records`
   - `id` (PK)
   - `user_id` (FK -> users.id)
   - `date` (Date)
   - `check_in` (DateTime)
   - `check_out` (DateTime, ola bilər null)
   - `status` (Enum: present, late, absent)

## API Endpoints

### Auth
- `POST /api/auth/login` - İstifadəçi girişi və JWT token-in verilməsi.
- `GET /api/auth/me` - Cari istifadəçi məlumatlarının gətirilməsi.

### Users (Admin / Manager)
- `GET /api/users` - İstifadəçilərin siyahısı.
- `POST /api/users` - Yeni istifadəçi yaratmaq.
- `GET /api/users/{id}` - İstifadəçi detalları.
- `PUT /api/users/{id}` - İstifadəçi məlumatlarının redaktəsi.
- `DELETE /api/users/{id}` - İstifadəçinin silinməsi.

### Departments (Admin)
- `GET /api/departments` - Şöbələrin siyahısı.
- `POST /api/departments` - Yeni şöbə.

### Attendance
- `POST /api/attendance/check-in` - Gündəlik giriş (Check-in).
- `POST /api/attendance/check-out` - Çıxış (Check-out).
- `GET /api/attendance` - Davamiyyət qeydlərinin siyahısı (işçi üçün özününkü, menecer üçün şöbəsininki).
- `GET /api/attendance/report` - Xüsusi hesabatlar üçün statistika.
