
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from backend.dependencies import get_db, get_current_user
from backend.models.users import User
from backend.models.profiles import Recruiter, Parent
from backend.models.jobs import Job, JobApplication
from backend.schemas.jobs import JobCreate, JobResponse, ApplicationCreate, ApplicationResponse

router = APIRouter()

@router.post("/", response_model=JobResponse)
def create_job(
    job: JobCreate, 
    db: Session = Depends(get_db), 
    current_user: User = Depends(get_current_user)
):
    if current_user.role != "recruiter":
        raise HTTPException(status_code=403, detail="Not authorized")
    
    recruiter = db.query(Recruiter).filter(Recruiter.user_id == current_user.id).first()
    if not recruiter:
        raise HTTPException(status_code=400, detail="Recruiter profile not not found")

    new_job = Job(recruiter_id=recruiter.id, **job.dict())
    db.add(new_job)
    db.commit()
    db.refresh(new_job)
    return new_job

@router.get("/", response_model=List[JobResponse])
def get_jobs(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    # Optionally filter by query params
    return db.query(Job).offset(skip).limit(limit).all()

@router.get("/my", response_model=List[JobResponse])
def get_my_jobs(
    db: Session = Depends(get_db), 
    current_user: User = Depends(get_current_user)
):
    if current_user.role != "recruiter":
        raise HTTPException(status_code=403, detail="Not authorized")
    
    recruiter = db.query(Recruiter).filter(Recruiter.user_id == current_user.id).first()
    if not recruiter:
        raise HTTPException(status_code=404, detail="Recruiter profile not found")
        
    return db.query(Job).filter(Job.recruiter_id == recruiter.id).all()

@router.get("/applications/my", response_model=List[ApplicationResponse])
def get_my_applications(
    db: Session = Depends(get_db), 
    current_user: User = Depends(get_current_user)
):
    if current_user.role != "parent":
        raise HTTPException(status_code=403, detail="Not authorized")
    
    parent = db.query(Parent).filter(Parent.user_id == current_user.id).first()
    if not parent:
        raise HTTPException(status_code=404, detail="Parent profile not found")
        
    apps = db.query(JobApplication).filter(JobApplication.parent_id == parent.id).all()
    
    results = []
    for app in apps:
        res = ApplicationResponse.from_orm(app)
        if app.job:
            res.job_title = app.job.title
            if app.job.recruiter:
                res.org_name = app.job.recruiter.org_name
        results.append(res)
        
    return results

@router.post("/{job_id}/apply", response_model=ApplicationResponse)
def apply_for_job(
    job_id: int, 
    db: Session = Depends(get_db), 
    current_user: User = Depends(get_current_user)
):
    if current_user.role != "parent":
        raise HTTPException(status_code=403, detail="Only parents can apply")
    
    parent = db.query(Parent).filter(Parent.user_id == current_user.id).first()
    if not parent:
        raise HTTPException(status_code=400, detail="Parent profile not found")
        
    application = JobApplication(
        job_id=job_id,
        parent_id=parent.id
    )
    db.add(application)
    db.commit()
    db.refresh(application)
    return application

@router.get("/{job_id}/applications", response_model=List[ApplicationResponse])
def get_job_applications(
    job_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if current_user.role != "recruiter":
        raise HTTPException(status_code=403, detail="Not authorized")
        
    # Verify job belongs to recruiter
    recruiter = db.query(Recruiter).filter(Recruiter.user_id == current_user.id).first()
    job = db.query(Job).filter(Job.id == job_id, Job.recruiter_id == recruiter.id).first()
    if not job:
        raise HTTPException(status_code=404, detail="Job not found or access denied")
        
    apps = db.query(JobApplication).filter(JobApplication.job_id == job_id).all()
    
    # Populate helper fields
    results = []
    for app in apps:
        # Pydantic model creation from ORM
        # We need to manually inject the extra fields since they aren't on the JobApplication model directly
        # or we could rely on Pydantic's from_orm if we added properties to the model, but this is explicit.
        
        # Access parent relationship
        parent = app.parent
        res = ApplicationResponse.from_orm(app)
        if parent:
            res.applicant_name = parent.full_name
            # Access skills from details JSON field
            if parent.details:
                res.applicant_skills = parent.details.get('skills', '')
            else:
                res.applicant_skills = ''
        results.append(res)
        
    return results

@router.put("/applications/{application_id}/status", response_model=ApplicationResponse)
def update_application_status(
    application_id: int,
    status: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if current_user.role != "recruiter":
        raise HTTPException(status_code=403, detail="Not authorized")
    
    # Get application
    application = db.query(JobApplication).filter(JobApplication.id == application_id).first()
    if not application:
        raise HTTPException(status_code=404, detail="Application not found")
        
    # Verify job belongs to recruiter
    job = application.job
    if not job or not job.recruiter or job.recruiter.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorized to update this application")
        
    application.status = status
    db.commit()
    db.refresh(application)
    
    # Return with helper fields
    res = ApplicationResponse.from_orm(application)
    if application.parent:
        res.applicant_name = application.parent.full_name
        if application.parent.details:
            res.applicant_skills = application.parent.details.get('skills', '')
    
    return res
