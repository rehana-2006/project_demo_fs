
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from backend.dependencies import get_db, get_current_user
from backend.models.users import User
from backend.models.profiles import Educator, Parent
from backend.models.children import Child
from backend.models.education import EducationalProgram, ProgramEnrollment
from backend.schemas.education import ProgramCreate, ProgramResponse, EnrollmentCreate, EnrollmentResponse

router = APIRouter()

@router.post("/", response_model=ProgramResponse)
def create_program(
    program: ProgramCreate, 
    db: Session = Depends(get_db), 
    current_user: User = Depends(get_current_user)
):
    if current_user.role != "educator":
        raise HTTPException(status_code=403, detail="Not authorized")
    
    educator = db.query(Educator).filter(Educator.user_id == current_user.id).first()
    if not educator:
        raise HTTPException(status_code=400, detail="Educator profile not found")

    new_program = EducationalProgram(educator_id=educator.id, **program.dict())
    db.add(new_program)
    db.commit()
    db.refresh(new_program)
    return new_program

@router.post("/{program_id}/enroll", response_model=EnrollmentResponse)
def enroll_child(
    program_id: int, 
    enrollment: EnrollmentCreate, 
    db: Session = Depends(get_db), 
    current_user: User = Depends(get_current_user)
):
    if current_user.role != "parent":
        raise HTTPException(status_code=403, detail="Not authorized")
    
    # Verify child belongs to parent
    child = db.query(Child).filter(Child.id == enrollment.child_id, Child.parent.has(user_id=current_user.id)).first()
    if not child:
        raise HTTPException(status_code=400, detail="Child not found or does not belong to user")
        
    new_enrollment = ProgramEnrollment(
        program_id=program_id,
        child_id=enrollment.child_id,
        special_need_notes=enrollment.special_need_notes
    )
    db.add(new_enrollment)
    db.commit()
    db.refresh(new_enrollment)
    return new_enrollment

@router.get("/", response_model=List[ProgramResponse])
def get_programs(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    programs = db.query(EducationalProgram).offset(skip).limit(limit).all()
    results = []
    for p in programs:
        res = ProgramResponse.from_orm(p)
        if p.educator:
            res.org_name = p.educator.org_name
        results.append(res)
    return results

@router.get("/my", response_model=List[ProgramResponse])
def get_my_programs(
    db: Session = Depends(get_db), 
    current_user: User = Depends(get_current_user)
):
    if current_user.role != "educator":
        raise HTTPException(status_code=403, detail="Not authorized")
    
    educator = db.query(Educator).filter(Educator.user_id == current_user.id).first()
    if not educator:
        raise HTTPException(status_code=404, detail="Educator profile not found")
        
    return db.query(EducationalProgram).filter(EducationalProgram.educator_id == educator.id).all()

@router.get("/enrollments/my", response_model=List[EnrollmentResponse])
def get_my_enrollments(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if current_user.role != "parent":
        raise HTTPException(status_code=403, detail="Not authorized")
        
    # Get all children for this parent
    # The Child model has a relationship back to Parent, so we can join or query
    # Assuming Child.parent_id links to Parent.id? Let's check Child model usage in enroll_child
    # enroll_child uses: Child.id == enrollment.child_id, Child.parent.has(user_id=current_user.id)
    
    # We can query enrollments where the child's parent has the current user_id
    enrollments = db.query(ProgramEnrollment).join(Child).join(Parent).filter(Parent.user_id == current_user.id).all()
    
    results = []
    for enroll in enrollments:
        res = EnrollmentResponse.from_orm(enroll)
        if enroll.program:
            res.program_title = enroll.program.title
            if enroll.program.educator:
                res.org_name = enroll.program.educator.org_name
        if enroll.child:
            res.child_name = enroll.child.name
        results.append(res)
        
    return results

@router.get("/{program_id}/enrollments", response_model=List[EnrollmentResponse])
def get_program_enrollments(
    program_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if current_user.role != "educator":
        raise HTTPException(status_code=403, detail="Not authorized")
    
    # Verify program belongs to educator
    educator = db.query(Educator).filter(Educator.user_id == current_user.id).first()
    program = db.query(EducationalProgram).filter(
        EducationalProgram.id == program_id, 
        EducationalProgram.educator_id == educator.id
    ).first()
    
    if not program:
        raise HTTPException(status_code=404, detail="Program not found or access denied")
        
    enrollments = db.query(ProgramEnrollment).filter(ProgramEnrollment.program_id == program_id).all()
    
    results = []
    for enroll in enrollments:
        res = EnrollmentResponse.from_orm(enroll)
        child = enroll.child
        if child:
            res.child_name = child.name
            res.child_age = child.age
            if child.parent:
                res.parent_name = child.parent.full_name
        results.append(res)
        
    return results

@router.put("/enrollments/{enrollment_id}/status", response_model=EnrollmentResponse)
def update_enrollment_status(
    enrollment_id: int,
    status: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if current_user.role != "educator":
        raise HTTPException(status_code=403, detail="Not authorized")
    
    # Get enrollment
    enrollment = db.query(ProgramEnrollment).filter(ProgramEnrollment.id == enrollment_id).first()
    if not enrollment:
        raise HTTPException(status_code=404, detail="Enrollment not found")
        
    # Verify program belongs to educator
    program = enrollment.program
    if not program or not program.educator or program.educator.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorized to update this enrollment")
        
    enrollment.status = status
    db.commit()
    db.refresh(enrollment)
    
    # Helper fields
    res = EnrollmentResponse.from_orm(enrollment)
    if enrollment.child:
        res.child_name = enrollment.child.name
        res.child_age = enrollment.child.age
        if enrollment.child.parent:
            res.parent_name = enrollment.child.parent.full_name
            
    return res
