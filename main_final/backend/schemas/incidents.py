
from pydantic import BaseModel
from typing import Optional
from datetime import datetime, date

class IncidentReportBase(BaseModel):
    incident_type: str
    description: str
    location: str
    city: str
    state: str
    date: Optional[date] = None
    urgency: str
    is_anonymous: str = "false" # string from form
    reporter_name: Optional[str] = None
    reporter_contact: Optional[str] = None

class IncidentReportCreate(IncidentReportBase):
    pass

class IncidentReportResponse(IncidentReportBase):
    id: int
    status: str
    created_at: datetime
    # Workflow fields
    classification: Optional[str] = None
    assigned_to: Optional[str] = None
    resolution_notes: Optional[str] = None
    resolution_date: Optional[date] = None
    
    class Config:
        from_attributes = True

class IncidentUpdateCreate(BaseModel):
    action_type: str
    notes: str

class IncidentUpdateResponse(IncidentUpdateCreate):
    id: int
    incident_id: int
    performed_by: Optional[int]
    created_at: datetime
    class Config:
        from_attributes = True
