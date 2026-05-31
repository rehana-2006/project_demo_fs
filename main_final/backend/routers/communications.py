
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from backend.dependencies import get_db, get_current_user
from backend.models.users import User
from backend.models.communications import Message, ContactSubmission
from backend.schemas.communications import MessageCreate, MessageResponse, ContactSubmissionCreate, ContactSubmissionResponse

router = APIRouter()

@router.post("/contact/", response_model=ContactSubmissionResponse)
def submit_contact_form(form: ContactSubmissionCreate, db: Session = Depends(get_db)):
    new_submission = ContactSubmission(**form.dict())
    db.add(new_submission)
    db.commit()
    db.refresh(new_submission)
    return new_submission

@router.post("/messages/", response_model=MessageResponse)
def send_message(
    message: MessageCreate, 
    db: Session = Depends(get_db), 
    current_user: User = Depends(get_current_user)
):
    new_message = Message(
        sender_id=current_user.id,
        recipient_id=message.recipient_id,
        subject=message.subject,
        body=message.body
    )
    db.add(new_message)
    db.commit()
    db.refresh(new_message)
    return new_message
