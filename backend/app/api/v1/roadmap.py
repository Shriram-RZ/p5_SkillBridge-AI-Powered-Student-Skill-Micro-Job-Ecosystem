from __future__ import annotations

from uuid import UUID

from fastapi import APIRouter, HTTPException, status
from sqlalchemy import select

from app.api.deps import CurrentUser, DBSession
from app.models.roadmap import CareerRoadmap, RoadmapStep
from app.prompts import roadmap_prompt
from app.prompts.career import CAREER_SYSTEM
from app.schemas.roadmap import RoadmapIn, RoadmapOut
from app.services.ai_service import AIServiceError, ai_service

router = APIRouter(prefix="/roadmap", tags=["roadmap"])


@router.post("", response_model=RoadmapOut, status_code=status.HTTP_201_CREATED)
async def create_roadmap(
    payload: RoadmapIn,
    current_user: CurrentUser,
    db: DBSession,
) -> RoadmapOut:
    profile = current_user.student_profile
    current_skills = payload.current_skills or (profile.skills if profile else None) or []
    interests = payload.interests or (profile.interests if profile else None) or []

    prompt = roadmap_prompt(
        target_role=payload.target_role,
        timeframe_months=payload.timeframe_months,
        current_skills=current_skills,
        interests=interests,
    )

    try:
        data = await ai_service.generate_json(prompt, system=CAREER_SYSTEM, temperature=0.5)
    except AIServiceError as exc:
        raise HTTPException(status_code=502, detail=str(exc)) from exc

    if not isinstance(data, dict):
        raise HTTPException(status_code=502, detail="Unexpected AI response shape")

    roadmap = CareerRoadmap(
        user_id=current_user.id,
        target_role=payload.target_role,
        timeframe_months=payload.timeframe_months,
        summary=data.get("summary"),
        milestones=data.get("milestones") or [],
        recommended_skills=data.get("recommended_skills") or [],
        recommended_projects=data.get("recommended_projects") or [],
    )
    db.add(roadmap)
    db.flush()

    for idx, step in enumerate(data.get("steps") or []):
        db.add(
            RoadmapStep(
                roadmap_id=roadmap.id,
                order_index=step.get("order_index", idx),
                title=step.get("title", f"Step {idx + 1}"),
                description=step.get("description"),
                category=step.get("category"),
                duration_weeks=step.get("duration_weeks"),
                resources=step.get("resources") or [],
            )
        )

    db.commit()
    db.refresh(roadmap)
    return RoadmapOut.model_validate(roadmap)


@router.get("", response_model=list[RoadmapOut])
def list_roadmaps(current_user: CurrentUser, db: DBSession) -> list[RoadmapOut]:
    rows = db.scalars(
        select(CareerRoadmap)
        .where(CareerRoadmap.user_id == current_user.id)
        .order_by(CareerRoadmap.created_at.desc())
    ).all()
    return [RoadmapOut.model_validate(r) for r in rows]


@router.get("/{roadmap_id}", response_model=RoadmapOut)
def get_roadmap(roadmap_id: UUID, current_user: CurrentUser, db: DBSession) -> RoadmapOut:
    roadmap = db.get(CareerRoadmap, roadmap_id)
    if not roadmap or roadmap.user_id != current_user.id:
        raise HTTPException(status_code=404, detail="Roadmap not found")
    return RoadmapOut.model_validate(roadmap)


@router.post("/{roadmap_id}/steps/{step_id}/toggle", response_model=RoadmapOut)
def toggle_step(
    roadmap_id: UUID,
    step_id: UUID,
    current_user: CurrentUser,
    db: DBSession,
) -> RoadmapOut:
    roadmap = db.get(CareerRoadmap, roadmap_id)
    if not roadmap or roadmap.user_id != current_user.id:
        raise HTTPException(status_code=404, detail="Roadmap not found")
    step = db.get(RoadmapStep, step_id)
    if not step or step.roadmap_id != roadmap.id:
        raise HTTPException(status_code=404, detail="Step not found")
    step.completed = not step.completed
    if step.completed:
        current_user.xp += 25
    db.commit()
    db.refresh(roadmap)
    return RoadmapOut.model_validate(roadmap)
