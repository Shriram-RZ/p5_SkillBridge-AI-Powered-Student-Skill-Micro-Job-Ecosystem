from __future__ import annotations

from fastapi import APIRouter, HTTPException, status

from app.api.deps import CurrentUser, DBSession
from app.models.user import StartupProfile, StudentProfile
from app.schemas.user import (
    StartupProfileIn,
    StartupProfileOut,
    StudentProfileIn,
    StudentProfileOut,
)

router = APIRouter(prefix="/users", tags=["users"])


@router.get("/me/student", response_model=StudentProfileOut)
def get_student_profile(current_user: CurrentUser, db: DBSession) -> StudentProfileOut:
    profile = current_user.student_profile
    if not profile:
        profile = StudentProfile(user_id=current_user.id)
        db.add(profile)
        db.commit()
        db.refresh(profile)
    return StudentProfileOut.model_validate(profile)


@router.put("/me/student", response_model=StudentProfileOut)
def update_student_profile(
    payload: StudentProfileIn,
    current_user: CurrentUser,
    db: DBSession,
) -> StudentProfileOut:
    profile = current_user.student_profile
    if not profile:
        profile = StudentProfile(user_id=current_user.id)
        db.add(profile)

    for field, value in payload.model_dump(exclude_unset=True).items():
        if value is not None and hasattr(value, "__str__") and field.endswith("_url"):
            value = str(value)
        setattr(profile, field, value)

    db.commit()
    db.refresh(profile)
    return StudentProfileOut.model_validate(profile)


@router.get("/me/startup", response_model=StartupProfileOut)
def get_startup_profile(current_user: CurrentUser) -> StartupProfileOut:
    profile = current_user.startup_profile
    if not profile:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="No startup profile")
    return StartupProfileOut.model_validate(profile)


@router.put("/me/startup", response_model=StartupProfileOut)
def update_startup_profile(
    payload: StartupProfileIn,
    current_user: CurrentUser,
    db: DBSession,
) -> StartupProfileOut:
    profile = current_user.startup_profile
    if not profile:
        profile = StartupProfile(user_id=current_user.id, company_name=payload.company_name)
        db.add(profile)

    for field, value in payload.model_dump(exclude_unset=True).items():
        if value is not None and field == "website":
            value = str(value)
        setattr(profile, field, value)

    db.commit()
    db.refresh(profile)
    return StartupProfileOut.model_validate(profile)
