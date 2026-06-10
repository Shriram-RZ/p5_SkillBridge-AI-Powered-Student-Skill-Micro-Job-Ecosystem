from __future__ import annotations

from fastapi import APIRouter, HTTPException, status
from sqlalchemy import select

from app.api.deps import CurrentUser, DBSession
from app.models.skill import SkillAnalysis
from app.prompts import skill_analysis_prompt
from app.prompts.skill import SKILL_SYSTEM
from app.schemas.skill import SkillAnalysisOut, SkillAnalyzeIn
from app.services.ai_service import AIServiceError, ai_service

router = APIRouter(prefix="/skills", tags=["skills"])


@router.post("/analyze", response_model=SkillAnalysisOut, status_code=status.HTTP_201_CREATED)
async def analyze_skills(
    payload: SkillAnalyzeIn,
    current_user: CurrentUser,
    db: DBSession,
) -> SkillAnalysisOut:
    profile = current_user.student_profile
    target_role = payload.target_role or (profile.target_role if profile else None)

    prompt = skill_analysis_prompt(
        resume_text=payload.resume_text,
        github_url=payload.github_url or (profile.github_url if profile else None),
        portfolio_url=payload.portfolio_url or (profile.website_url if profile else None),
        linkedin_summary=payload.linkedin_summary,
        target_role=target_role,
        projects=payload.projects,
    )

    try:
        data = await ai_service.generate_json(prompt, system=SKILL_SYSTEM, temperature=0.4)
    except AIServiceError as exc:
        raise HTTPException(status_code=status.HTTP_502_BAD_GATEWAY, detail=str(exc)) from exc

    if not isinstance(data, dict):
        raise HTTPException(status_code=502, detail="Unexpected AI response shape")

    analysis = SkillAnalysis(
        user_id=current_user.id,
        overall_score=float(data.get("overall_score", 0)),
        technical_score=float(data.get("technical_score", 0)),
        soft_score=float(data.get("soft_score", 0)),
        project_score=float(data.get("project_score", 0)),
        job_readiness=float(data.get("job_readiness", 0)),
        radar=data.get("radar"),
        strengths=data.get("strengths") or [],
        weaknesses=data.get("weaknesses") or [],
        missing_skills=data.get("missing_skills") or [],
        growth_recommendations=data.get("growth_recommendations") or [],
        summary=data.get("summary"),
    )
    db.add(analysis)
    db.commit()
    db.refresh(analysis)
    return SkillAnalysisOut.model_validate(analysis)


@router.get("/latest", response_model=SkillAnalysisOut)
def latest_analysis(current_user: CurrentUser, db: DBSession) -> SkillAnalysisOut:
    analysis = db.scalar(
        select(SkillAnalysis)
        .where(SkillAnalysis.user_id == current_user.id)
        .order_by(SkillAnalysis.created_at.desc())
    )
    if not analysis:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="No analysis yet")
    return SkillAnalysisOut.model_validate(analysis)


@router.get("/history", response_model=list[SkillAnalysisOut])
def history(current_user: CurrentUser, db: DBSession) -> list[SkillAnalysisOut]:
    rows = db.scalars(
        select(SkillAnalysis)
        .where(SkillAnalysis.user_id == current_user.id)
        .order_by(SkillAnalysis.created_at.desc())
        .limit(20)
    ).all()
    return [SkillAnalysisOut.model_validate(r) for r in rows]
