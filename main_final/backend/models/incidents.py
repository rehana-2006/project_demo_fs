
from sqlalchemy import Column, Integer, String, ForeignKey, Text, DateTime, func, Date
from sqlalchemy.orm import relationship
from backend.db.base_class import Base

class IncidentReport(Base):
    __tablename__ = "incident_reports"

    id = Column(Integer, primary_key=True, index=True)
    incident_type = Column(String)
    description = Column(Text)
    location = Column(String)
    city = Column(String)
    state = Column(String)
    date = Column(Date, nullable=True) # Date of incident
    urgency = Column(String)
    is_anonymous = Column(String) # "true" or "false" string or boolean, keeping string for safety with form checks
    reporter_name = Column(String, nullable=True)
    reporter_contact = Column(String, nullable=True)
    status = Column(String, default="NEW") # NEW, INVESTIGATING, RESOLVED
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    # Workflow fields
    classification = Column(String, nullable=True)
    assigned_to = Column(String, nullable=True) # Text for now (e.g. "Org Name"), could be ID
    resolution_notes = Column(Text, nullable=True)
    resolution_date = Column(Date, nullable=True)

class IncidentUpdate(Base):
    __tablename__ = "incident_updates"

    id = Column(Integer, primary_key=True, index=True)
    incident_id = Column(Integer, ForeignKey("incident_reports.id"), nullable=False)
    action_type = Column(String) # ROUTED, RESOLVED, COMMENT
    notes = Column(Text)
    performed_by = Column(Integer, ForeignKey("admins.id"), nullable=True) # Optional, can be system or basic admin
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    incident = relationship("IncidentReport")
    admin = relationship("backend.models.profiles.Admin")
