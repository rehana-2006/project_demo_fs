
from sqlalchemy import Column, Integer, String, ForeignKey, Text, DateTime, func, Date
from sqlalchemy.orm import relationship
from backend.db.base_class import Base

class EducationalProgram(Base):
    __tablename__ = "educational_programs"

    id = Column(Integer, primary_key=True, index=True)
    educator_id = Column(Integer, ForeignKey("educators.id"), nullable=False)
    title = Column(String, index=True)
    description = Column(Text)
    location = Column(String)
    capacity = Column(Integer)
    target_age_group = Column(String)
    program_type = Column(String)
    start_date = Column(Date)
    duration = Column(String)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    educator = relationship("Educator")

class ProgramEnrollment(Base):
    __tablename__ = "program_enrollments"

    id = Column(Integer, primary_key=True, index=True)
    program_id = Column(Integer, ForeignKey("educational_programs.id"), nullable=False)
    child_id = Column(Integer, ForeignKey("children.id"), nullable=False)
    status = Column(String, default="pending") # pending, enrolled, rejected
    special_need_notes = Column(Text, nullable=True)
    request_date = Column(DateTime(timezone=True), server_default=func.now())

    program = relationship("EducationalProgram")
    child = relationship("Child")
