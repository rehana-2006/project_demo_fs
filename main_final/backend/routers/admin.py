
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List, Dict
from backend.dependencies import get_db, get_current_user
from backend.models.users import User
from backend.models.incidents import IncidentReport
from backend.models.jobs import Job, JobApplication
from backend.models.education import EducationalProgram, ProgramEnrollment
from backend.models.profiles import Recruiter, Educator

router = APIRouter()

@router.get("/stats")
def get_stats(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    if current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Not authorized")
    
    return {
        "users": db.query(User).count(),
        "incidents": db.query(IncidentReport).count(),
        "jobs": db.query(Job).count(),
        "educational_programs": db.query(EducationalProgram).count()
    }

@router.get("/users")
def get_users(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    if current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Not authorized")
    # Return simple list for now, ideally use schema
    return db.query(User).all()


@router.get("/pending-verifications")
def get_pending_verifications(
    db: Session = Depends(get_db), 
    current_user: User = Depends(get_current_user)
):
    if current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Not authorized")
        
    recruiters = db.query(Recruiter).filter(Recruiter.is_verified == False).all()
    educators = db.query(Educator).filter(Educator.is_verified == False).all() 
    
    return {
        "recruiters": recruiters,
        "educators": educators
    }

@router.post("/verify/{user_type}/{id}")
def verify_partner(
    user_type: str,
    id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Not authorized")
    
    if user_type == "recruiter":
        profile = db.query(Recruiter).filter(Recruiter.id == id).first()
    elif user_type == "educator":
        profile = db.query(Educator).filter(Educator.id == id).first()
    else:
        raise HTTPException(status_code=400, detail="Invalid user type")
        
    if not profile:
        raise HTTPException(status_code=404, detail="Profile not found")
        
    profile.is_verified = True
    db.commit()
    return {"status": "verified"}


@router.get("/activity/jobs")
def get_job_activity(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    if current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Not authorized")
    
    # Return all jobs with applicant counts
    jobs = db.query(Job).all()
    results = []
    for job in jobs:
        applicant_count = db.query(JobApplication).filter(JobApplication.job_id == job.id).count()
        org_name = job.recruiter.org_name if job.recruiter else "Unknown"
        results.append({
            "title": job.title,
            "org_name": org_name,
            "applicant_count": applicant_count,
            "status": "Active" # Or calculate based on dates
        })
    return results

@router.get("/activity/enrollments")
def get_enrollment_activity(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    if current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Not authorized")
      
    enrollments = db.query(ProgramEnrollment).order_by(ProgramEnrollment.id.desc()).limit(20).all()
    results = []
    for enr in enrollments:
        child_name = enr.child.name if enr.child else "Unknown"
        program_title = enr.program.title if enr.program else "Unknown"
        org_name = enr.program.educator.org_name if (enr.program and enr.program.educator) else "Unknown"
        results.append({
            "child_name": child_name,
            "program_title": program_title,
            "org_name": org_name,
            "status": enr.status
        })
    return results


