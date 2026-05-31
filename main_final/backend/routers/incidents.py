
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from backend.dependencies import get_db, get_current_user
from backend.models.users import User
from backend.models.incidents import IncidentReport
from backend.schemas.incidents import IncidentReportCreate, IncidentReportResponse

router = APIRouter()

@router.post("/", response_model=IncidentReportResponse)
def create_incident_report(
    report: IncidentReportCreate, 
    db: Session = Depends(get_db)  # Public endpoint, no user required (can be anonymous)
):
    new_report = IncidentReport(**report.dict())
    db.add(new_report)
    db.commit()
    db.refresh(new_report)
    return new_report

@router.get("/", response_model=List[IncidentReportResponse])
def get_reports(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Not authorized")
    return db.query(IncidentReport).all()

@router.get("/{report_id}", response_model=IncidentReportResponse)
def get_report(
    report_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Not authorized")
        
    report = db.query(IncidentReport).filter(IncidentReport.id == report_id).first()
    if not report:
        raise HTTPException(status_code=404, detail="Report not found")
        
    return report

@router.put("/{report_id}")
def update_report(
    report_id: int,
    status: str = None, 
    notes: str = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Not authorized")
        
    report = db.query(IncidentReport).filter(IncidentReport.id == report_id).first()
    if not report:
        raise HTTPException(status_code=404, detail="Report not found")
        
    if status:
        report.status = status
    # If we had a notes field we would update it here: report.notes = notes
    
    db.commit()
    db.refresh(report)
    return report
