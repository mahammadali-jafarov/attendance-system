# Davamiyyət Sistemi (Attendance System)

Bu layihə işçilərin davamiyyətini (giriş-çıxış vaxtlarını) izləmək, menecerlər və adminlər üçün hesabatlar təqdim etmək məqsədi ilə hazırlanmış tam stack (Full-Stack) veb tətbiqidir.

## Məqsəd
Sistemin əsas məqsədi işçilərin davamiyyət qeydlərinin rəqəmsallaşdırılması, işə gecikmə və ya gəlməmə hallarının uçotunun asanlıqla aparılmasıdır.

## Rollar
- **Admin**: Bütün sistemi idarə edir, yeni şöbələr, menecerlər və işçilər yarada bilər.
- **Menecer (Manager)**: Öz şöbəsindəki işçilərin davamiyyət cədvəllərini görür və hesabatlar çıxara bilər.
- **İşçi (Employee)**: Sistemə daxil olub gündəlik davamiyyət qeydini (Check-in / Check-out) edir və öz keçmiş davamiyyət tarixçəsini görür.

## Texnologiya Stack-i
- **Backend**: FastAPI (Python)
- **Frontend**: React (Vite)
- **Database**: PostgreSQL (Supabase cloud vasitəsilə)
- **ORM**: SQLAlchemy
- **Database Miqrasiyaları**: Alembic
- **Auth**: JWT (JSON Web Tokens)

## MVP Xüsusiyyətlər (Minimum Viable Product)
1. İstifadəçilərin qeydiyyatı və sistemə daxil olması (Login/Auth).
2. İşçilərin qeydiyyata alınması və rolların idarəedilməsi.
3. Gündəlik davamiyyət qeydi (Check-in və Check-out).
4. İdarəetmə paneli (Dashboard) və statistika.
5. Davamiyyət hesabatlarının göstərilməsi.

## Arxitektura
Layihənin arxitekturası və baza sxemi haqqında ətraflı məlumatı [docs/architecture.md](docs/architecture.md) sənədində tapa bilərsiniz.
