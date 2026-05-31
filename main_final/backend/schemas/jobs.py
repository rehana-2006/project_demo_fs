
from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime

class JobBase(BaseModel):
    title: str
    description: str
    location: str
    salary_range: str
    job_type: str
    status: Optional[str] = "open"

class JobCreate(JobBase):
    pass

class JobResponse(JobBase):
    id: int
    recruiter_id: int
    created_at: datetime
    class Config:
        from_attributes = True

class ApplicationBase(BaseModel):
    pass

class ApplicationCreate(ApplicationBase):
    pass

class ApplicationResponse(ApplicationBase):
    id: int
    job_id: int
    parent_id: int
    status: str
    applied_at: datetime
    
    # helper fields for UI convenience
    applicant_name: Optional[str] = None
    applicant_skills: Optional[str] = None
    
    # For parents view
    job_title: Optional[str] = None
    org_name: Optional[str] = None
    
    class Config:
        from_attributes = True

