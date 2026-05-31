
from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime, date

class ProgramBase(BaseModel):
    title: str
    description: str
    location: str
    capacity: int
    target_age_group: str
    program_type: str
    start_date: date
    duration: str

class ProgramCreate(ProgramBase):
    pass

class ProgramResponse(ProgramBase):
    id: int
    educator_id: int
    created_at: datetime
    org_name: Optional[str] = None
    class Config:
        from_attributes = True

class EnrollmentCreate(BaseModel):
    child_id: int
    special_need_notes: Optional[str] = None

class EnrollmentResponse(BaseModel):
    id: int
    program_id: int
    child_id: int
    status: str
    special_need_notes: Optional[str]
    request_date: datetime
    
    # helper fields
    child_name: Optional[str] = None
    child_age: Optional[int] = None
    parent_name: Optional[str] = None
    
    # For parents view
    program_title: Optional[str] = None
    org_name: Optional[str] = None
    
    class Config:
        from_attributes = True

