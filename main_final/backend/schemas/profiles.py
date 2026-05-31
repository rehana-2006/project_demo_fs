
from pydantic import BaseModel
from typing import Optional, List, Any, Dict
from datetime import datetime

# --- Child Schemas ---
class ChildBase(BaseModel):
    name: str
    age: int
    grade: Optional[str] = None
    school_status: str
    interests: Optional[str] = None

class ChildCreate(ChildBase):
    pass

class ChildResponse(ChildBase):
    id: int
    parent_id: int
    class Config:
        from_attributes = True

# --- Parent Schemas ---
class ParentBase(BaseModel):
    full_name: str
    phone: str
    location: str
    details: Dict[str, Any] = {} # skills, experience, etc.

class ParentCreate(ParentBase):
    children: List[ChildCreate] = []

class ParentResponse(ParentBase):
    id: int
    user_id: int
    email: Optional[str] = None
    children: List[ChildResponse] = []
    class Config:
        from_attributes = True

# --- Educator Schemas ---
class EducatorBase(BaseModel):
    org_name: str
    org_type: str
    mission: str
    capacity: int
    target_age_range: str
    specialization: Dict[str, Any] # List of specializations
    contact_name: str
    phone: str
    address: str
    city: str
    state: str
    pincode: str
    documents_path: Optional[str] = None

class EducatorCreate(EducatorBase):
    pass

class EducatorResponse(EducatorBase):
    id: int
    user_id: int
    email: Optional[str] = None
    class Config:
        from_attributes = True

# --- Recruiter Schemas ---
class RecruiterBase(BaseModel):
    org_name: str
    org_type: str
    mission: str
    contact_name: str
    phone: str
    address: str
    city: str
    state: str
    pincode: str
    documents_path: Optional[str] = None

class RecruiterCreate(RecruiterBase):
    pass

class RecruiterResponse(RecruiterBase):
    id: int
    user_id: int
    email: Optional[str] = None
    class Config:
        from_attributes = True

# --- Admin Schemas ---
class AdminBase(BaseModel):
    full_name: str
    department: str

class AdminCreate(AdminBase):
    pass

class AdminResponse(AdminBase):
    id: int
    user_id: int
    class Config:
        from_attributes = True

# --- Update Schemas ---
class ParentUpdate(BaseModel):
    full_name: Optional[str] = None
    phone: Optional[str] = None
    location: Optional[str] = None
    details: Optional[Dict[str, Any]] = None

class EducatorUpdate(BaseModel):
    org_name: Optional[str] = None
    mission: Optional[str] = None
    capacity: Optional[int] = None
    target_age_range: Optional[str] = None
    specialization: Optional[Dict[str, Any]] = None
    contact_name: Optional[str] = None
    phone: Optional[str] = None
    address: Optional[str] = None
    city: Optional[str] = None
    state: Optional[str] = None
    pincode: Optional[str] = None

class RecruiterUpdate(BaseModel):
    org_name: Optional[str] = None
    mission: Optional[str] = None
    contact_name: Optional[str] = None
    phone: Optional[str] = None
    address: Optional[str] = None
    city: Optional[str] = None
    state: Optional[str] = None
    pincode: Optional[str] = None
