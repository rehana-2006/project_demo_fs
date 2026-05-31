
from pydantic import BaseModel, EmailStr
from typing import Optional
from datetime import datetime

class MessageCreate(BaseModel):
    recipient_id: int
    subject: str
    body: str

class MessageResponse(MessageCreate):
    id: int
    sender_id: int
    is_read: bool
    sent_at: datetime
    class Config:
        from_attributes = True

class ContactSubmissionCreate(BaseModel):
    full_name: str
    email: EmailStr
    category: str
    subject: str
    message: str

class ContactSubmissionResponse(ContactSubmissionCreate):
    id: int
    status: str
    created_at: datetime
    class Config:
        from_attributes = True
