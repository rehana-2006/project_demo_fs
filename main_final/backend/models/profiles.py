
from sqlalchemy import Column, Integer, String, ForeignKey, Text, JSON, Boolean
from sqlalchemy.orm import relationship
from backend.db.base_class import Base

class Parent(Base):
    __tablename__ = "parents"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), unique=True, nullable=False)
    full_name = Column(String, index=True)
    phone = Column(String)
    location = Column(String)
    details = Column(JSON) # stores skills, experience, availability
    
    # Relationships
    children = relationship("Child", back_populates="parent")
    user = relationship("User")

class Educator(Base):
    __tablename__ = "educators"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), unique=True, nullable=False)
    org_name = Column(String, index=True)
    org_type = Column(String)
    mission = Column(Text)
    capacity = Column(Integer)
    target_age_range = Column(String)
    specialization = Column(JSON)
    contact_name = Column(String)
    phone = Column(String)
    address = Column(Text)
    city = Column(String)
    state = Column(String)
    pincode = Column(String)
    documents_path = Column(String, nullable=True)
    is_verified = Column(Boolean, default=False)

    user = relationship("User")

class Recruiter(Base):
    __tablename__ = "recruiters"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), unique=True, nullable=False)
    org_name = Column(String, index=True)
    org_type = Column(String)
    mission = Column(Text)
    contact_name = Column(String)
    phone = Column(String)
    address = Column(Text)
    city = Column(String)
    state = Column(String)
    pincode = Column(String)
    documents_path = Column(String, nullable=True)
    is_verified = Column(Boolean, default=False)

    user = relationship("User")
    jobs = relationship("Job", back_populates="recruiter")

class Admin(Base):
    __tablename__ = "admins"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), unique=True, nullable=False)
    full_name = Column(String)
    department = Column(String)

    user = relationship("User")
