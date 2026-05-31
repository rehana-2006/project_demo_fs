
from sqlalchemy import Column, Integer, String, ForeignKey, Text, DateTime, func, Boolean
from sqlalchemy.orm import relationship
from backend.db.base_class import Base

class Message(Base):
    __tablename__ = "messages"

    id = Column(Integer, primary_key=True, index=True)
    sender_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    recipient_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    subject = Column(String)
    body = Column(Text)
    is_read = Column(Boolean, default=False)
    sent_at = Column(DateTime(timezone=True), server_default=func.now())

    sender = relationship("backend.models.users.User", foreign_keys=[sender_id])
    recipient = relationship("backend.models.users.User", foreign_keys=[recipient_id])

class ContactSubmission(Base):
    __tablename__ = "contact_submissions"

    id = Column(Integer, primary_key=True, index=True)
    full_name = Column(String)
    email = Column(String)
    category = Column(String)
    subject = Column(String)
    message = Column(Text)
    status = Column(String, default="new")
    created_at = Column(DateTime(timezone=True), server_default=func.now())
