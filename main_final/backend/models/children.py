
from sqlalchemy import Column, Integer, String, ForeignKey
from sqlalchemy.orm import relationship
from backend.db.base_class import Base

class Child(Base):
    __tablename__ = "children"

    id = Column(Integer, primary_key=True, index=True)
    parent_id = Column(Integer, ForeignKey("parents.id"), nullable=False)
    name = Column(String)
    age = Column(Integer)
    grade = Column(String, nullable=True)
    school_status = Column(String)
    interests = Column(String, nullable=True)

    parent = relationship("Parent", back_populates="children")
