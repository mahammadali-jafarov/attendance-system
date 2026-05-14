from fastapi import APIRouter, Depends
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session
from app.db.database import get_db
from app.services.report_service import ReportService
from app.core.security import require_manager, User

router = APIRouter(prefix="/reports", tags=["reports"])

@router.get("/excel")
def download_excel_report(
    year: int, 
    month: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_manager)
):
    output = ReportService.generate_excel_report(db, year, month)
    filename = f"Attendance_Report_{year}_{month}.xlsx"
    return StreamingResponse(
        output, 
        media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        headers={"Content-Disposition": f"attachment; filename={filename}"}
    )

@router.get("/pdf")
def download_pdf_report(
    year: int, 
    month: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_manager)
):
    output = ReportService.generate_pdf_report(db, year, month)
    filename = f"Attendance_Report_{year}_{month}.pdf"
    return StreamingResponse(
        output, 
        media_type="application/pdf",
        headers={"Content-Disposition": f"attachment; filename={filename}"}
    )
