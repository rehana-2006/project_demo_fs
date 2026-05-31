
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from backend.dependencies import get_db, get_current_user
from backend.models.users import User
from backend.models.profiles import Parent, Educator, Recruiter, Admin
from backend.models.children import Child
from backend.schemas.profiles import (
    ParentCreate, ParentResponse, ParentUpdate,
    EducatorCreate, EducatorResponse, EducatorUpdate,
    RecruiterCreate, RecruiterResponse, RecruiterUpdate,
    ChildCreate
)

router = APIRouter()

# --- Parent Profiles ---
@router.post("/parents/profile", response_model=ParentResponse)
def create_parent_profile(
    profile: ParentCreate, 
    db: Session = Depends(get_db), 
    current_user: User = Depends(get_current_user)
):
    if current_user.role != "parent":
        raise HTTPException(status_code=403, detail="Not authorized")
    
    # Create Parent
    db_parent = Parent(
        user_id=current_user.id,
        full_name=profile.full_name,
        phone=profile.phone,
        location=profile.location,
        details=profile.details
    )
    db.add(db_parent)
    db.commit()
    db.refresh(db_parent)

    # Add Children
    for child in profile.children:
        db_child = Child(
            parent_id=db_parent.id,
            **child.dict()
        )
        db.add(db_child)
    
    db.commit()
    db.refresh(db_parent)
    return db_parent

@router.get("/parents/me", response_model=ParentResponse)
def get_parent_me(
    db: Session = Depends(get_db), 
    current_user: User = Depends(get_current_user)
):
    parent = db.query(Parent).filter(Parent.user_id == current_user.id).first()
    if not parent:
        raise HTTPException(status_code=404, detail="Profile not found")
    parent.email = current_user.email
    return parent

@router.put("/parents/me", response_model=ParentResponse)
def update_parent_profile(
    profile_update: ParentUpdate,
    db: Session = Depends(get_db), 
    current_user: User = Depends(get_current_user)
):
    parent = db.query(Parent).filter(Parent.user_id == current_user.id).first()
    if not parent:
        raise HTTPException(status_code=404, detail="Profile not found")
        
    update_data = profile_update.dict(exclude_unset=True)
    for key, value in update_data.items():
        setattr(parent, key, value)
        
    db.commit()
    db.refresh(parent)
    return parent

# --- Educator Profiles ---
@router.post("/educators/profile", response_model=EducatorResponse)
def create_educator_profile(
    profile: EducatorCreate, 
    db: Session = Depends(get_db), 
    current_user: User = Depends(get_current_user)
):
    if current_user.role != "educator":
        raise HTTPException(status_code=403, detail="Not authorized")
    
    db_educator = Educator(user_id=current_user.id, **profile.dict())
    db.add(db_educator)
    db.commit()
    db.refresh(db_educator)
    return db_educator

@router.get("/educators/me", response_model=EducatorResponse)
def get_educator_me(
    db: Session = Depends(get_db), 
    current_user: User = Depends(get_current_user)
):
    educator = db.query(Educator).filter(Educator.user_id == current_user.id).first()
    if not educator:
        raise HTTPException(status_code=404, detail="Profile not found")
    educator.email = current_user.email
    return educator

@router.put("/educators/me", response_model=EducatorResponse)
def update_educator_profile(
    profile_update: EducatorUpdate,
    db: Session = Depends(get_db), 
    current_user: User = Depends(get_current_user)
):
    educator = db.query(Educator).filter(Educator.user_id == current_user.id).first()
    if not educator:
        raise HTTPException(status_code=404, detail="Profile not found")
        
    update_data = profile_update.dict(exclude_unset=True)
    for key, value in update_data.items():
        setattr(educator, key, value)
        
    db.commit()
    db.refresh(educator)
    return educator

# --- Recruiter Profiles ---
@router.post("/recruiters/profile", response_model=RecruiterResponse)
def create_recruiter_profile(
    profile: RecruiterCreate, 
    db: Session = Depends(get_db), 
    current_user: User = Depends(get_current_user)
):
    if current_user.role != "recruiter":
        raise HTTPException(status_code=403, detail="Not authorized")
    
    db_recruiter = Recruiter(user_id=current_user.id, **profile.dict())
    db.add(db_recruiter)
    db.commit()
    db.refresh(db_recruiter)
    return db_recruiter

@router.get("/recruiters/me", response_model=RecruiterResponse)
def get_recruiter_me(
    db: Session = Depends(get_db), 
    current_user: User = Depends(get_current_user)
):
    recruiter = db.query(Recruiter).filter(Recruiter.user_id == current_user.id).first()
    if not recruiter:
        raise HTTPException(status_code=404, detail="Profile not found")
    recruiter.email = current_user.email
    return recruiter

@router.put("/recruiters/me", response_model=RecruiterResponse)
def update_recruiter_profile(
    profile_update: RecruiterUpdate,
    db: Session = Depends(get_db), 
    current_user: User = Depends(get_current_user)
):
    recruiter = db.query(Recruiter).filter(Recruiter.user_id == current_user.id).first()
    if not recruiter:
        raise HTTPException(status_code=404, detail="Profile not found")
        
    update_data = profile_update.dict(exclude_unset=True)
    for key, value in update_data.items():
        setattr(recruiter, key, value)
        
    db.commit()
    db.refresh(recruiter)
    return recruiter
