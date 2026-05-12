import pandas as pd
from io import BytesIO
from sqlalchemy.orm import Session
from app.models.models import AttendanceRecord, Employee, Department
from datetime import date
from reportlab.lib.pagesizes import letter
from reportlab.platypus import SimpleDocTemplate, Table, TableStyle, Paragraph
from reportlab.lib.styles import getSampleStyleSheet
from reportlab.lib import colors

class ReportService:
    @staticmethod
    def get_monthly_report_data(db: Session, year: int, month: int):
        # Fetch records for the given month
        start_date = date(year, month, 1)
        if month == 12:
            end_date = date(year + 1, 1, 1)
        else:
            end_date = date(year, month + 1, 1)
            
        records = db.query(AttendanceRecord).filter(
            AttendanceRecord.date >= start_date,
            AttendanceRecord.date < end_date
        ).all()
        
        # Convert to list of dicts for Pandas
        data = []
        for r in records:
            emp = db.query(Employee).filter(Employee.id == r.employee_id).first()
            dept = db.query(Department).filter(Department.id == emp.department_id).first() if emp else None
            
            data.append({
                "Tarix": r.date,
                "İşçi": emp.full_name if emp else "Naməlum",
                "Şöbə": dept.name if dept else "Naməlum",
                "Giriş": r.check_in.strftime("%H:%M") if r.check_in else "-",
                "Çıxış": r.check_out.strftime("%H:%M") if r.check_out else "-",
                "Status": r.status.value if r.status else "-",
                "Gecikmə (dəq)": r.late_minutes,
                "İş saatı": r.work_hours or 0
            })
            
        return pd.DataFrame(data)

    @staticmethod
    def generate_excel_report(db: Session, year: int, month: int) -> BytesIO:
        df = ReportService.get_monthly_report_data(db, year, month)
        
        output = BytesIO()
        with pd.ExcelWriter(output, engine='openpyxl') as writer:
            df.to_excel(writer, index=False, sheet_name=f"{year}-{month}")
            
        output.seek(0)
        return output

    @staticmethod
    def generate_pdf_report(db: Session, year: int, month: int) -> BytesIO:
        df = ReportService.get_monthly_report_data(db, year, month)
        
        output = BytesIO()
        doc = SimpleDocTemplate(output, pagesize=letter)
        styles = getSampleStyleSheet()
        elements = []
        
        # Title
        elements.append(Paragraph(f"Aylıq Davamiyyət Hesabatı ({year}-{month})", styles['Title']))
        
        # Convert DataFrame to list of lists for ReportLab Table
        data = [df.columns.tolist()] + df.values.tolist()
        
        # Create Table
        t = Table(data)
        t.setStyle(TableStyle([
            ('BACKGROUND', (0,0), (-1,0), colors.dodgerblue),
            ('TEXTCOLOR', (0,0), (-1,0), colors.whitesmoke),
            ('ALIGN', (0,0), (-1,-1), 'CENTER'),
            ('FONTNAME', (0,0), (-1,0), 'Helvetica-Bold'),
            ('BOTTOMPADDING', (0,0), (-1,0), 12),
            ('BACKGROUND', (0,1), (-1,-1), colors.beige),
            ('GRID', (0,0), (-1,-1), 1, colors.black)
        ]))
        
        elements.append(t)
        doc.build(elements)
        
        output.seek(0)
        return output
