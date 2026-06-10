from __future__ import annotations

import secrets
from uuid import UUID

from fastapi import APIRouter, HTTPException, status
from sqlalchemy import select

from app.api.deps import CurrentUser, DBSession
from app.models.skill import Portfolio
from app.prompts import portfolio_prompt, resume_optimize_prompt
from app.schemas.skill import PortfolioIn, PortfolioOut
from app.services.ai_service import AIServiceError, ai_service

router = APIRouter(prefix="/portfolio", tags=["portfolio"])


@router.get("", response_model=list[PortfolioOut])
def list_portfolios(current_user: CurrentUser, db: DBSession) -> list[PortfolioOut]:
    rows = db.scalars(
        select(Portfolio).where(Portfolio.user_id == current_user.id).order_by(Portfolio.created_at.desc())
    ).all()
    return [PortfolioOut.model_validate(r) for r in rows]


@router.post("", response_model=PortfolioOut, status_code=status.HTTP_201_CREATED)
async def create_portfolio(
    payload: PortfolioIn,
    current_user: CurrentUser,
    db: DBSession,
) -> PortfolioOut:
    case_studies: list = []
    summary = payload.summary
    if payload.projects:
        try:
            data = await ai_service.generate_json(
                portfolio_prompt(
                    student={
                        "name": current_user.full_name,
                        "headline": getattr(current_user.student_profile, "headline", None),
                        "skills": getattr(current_user.student_profile, "skills", []) or [],
                    },
                    projects=payload.projects or [],
                ),
                temperature=0.6,
            )
            if isinstance(data, dict):
                summary = summary or data.get("summary")
                case_studies = data.get("case_studies") or []
        except AIServiceError:
            pass

    portfolio = Portfolio(
        user_id=current_user.id,
        title=payload.title,
        summary=summary,
        template=payload.template,
        projects=payload.projects or [],
        case_studies=case_studies,
        public_slug=secrets.token_urlsafe(8).lower(),
    )
    db.add(portfolio)
    db.commit()
    db.refresh(portfolio)
    return PortfolioOut.model_validate(portfolio)


@router.get("/{portfolio_id}", response_model=PortfolioOut)
def get_portfolio(portfolio_id: UUID, current_user: CurrentUser, db: DBSession) -> PortfolioOut:
    portfolio = db.get(Portfolio, portfolio_id)
    if not portfolio or portfolio.user_id != current_user.id:
        raise HTTPException(status_code=404, detail="Portfolio not found")
    return PortfolioOut.model_validate(portfolio)


@router.post("/{portfolio_id}/publish", response_model=PortfolioOut)
def publish_portfolio(portfolio_id: UUID, current_user: CurrentUser, db: DBSession) -> PortfolioOut:
    portfolio = db.get(Portfolio, portfolio_id)
    if not portfolio or portfolio.user_id != current_user.id:
        raise HTTPException(status_code=404, detail="Portfolio not found")
    portfolio.is_published = True
    db.commit()
    db.refresh(portfolio)
    return PortfolioOut.model_validate(portfolio)


@router.get("/public/{slug}", response_model=PortfolioOut)
def get_public_portfolio(slug: str, db: DBSession) -> PortfolioOut:
    portfolio = db.scalar(
        select(Portfolio).where(Portfolio.public_slug == slug, Portfolio.is_published.is_(True))
    )
    if not portfolio:
        raise HTTPException(status_code=404, detail="Portfolio not found")
    return PortfolioOut.model_validate(portfolio)


@router.post("/optimize-resume")
async def optimize_resume(payload: dict, current_user: CurrentUser) -> dict:
    resume_text = payload.get("resume_text", "")
    target_role = payload.get("target_role")
    if not resume_text:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="resume_text is required")
    try:
        data = await ai_service.generate_json(
            resume_optimize_prompt(resume_text=resume_text, target_role=target_role),
            temperature=0.4,
        )
    except AIServiceError as exc:
        raise HTTPException(status_code=502, detail=str(exc)) from exc
    return data if isinstance(data, dict) else {}
