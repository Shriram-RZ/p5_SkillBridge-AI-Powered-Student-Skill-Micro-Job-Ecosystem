from __future__ import annotations

from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, ConfigDict


class SkillAnalyzeIn(BaseModel):
    resume_text: str | None = None
    github_url: str | None = None
    portfolio_url: str | None = None
    linkedin_summary: str | None = None
    target_role: str | None = None
    projects: list[dict] | None = None


class SkillAnalysisOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    user_id: UUID
    overall_score: float
    technical_score: float
    soft_score: float
    project_score: float
    job_readiness: float
    radar: dict | None
    strengths: list | None
    weaknesses: list | None
    missing_skills: list | None
    growth_recommendations: list | None
    summary: str | None
    created_at: datetime


class PortfolioIn(BaseModel):
    title: str
    summary: str | None = None
    template: str = "aurora"
    projects: list[dict] | None = None


class PortfolioOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    user_id: UUID
    title: str
    summary: str | None
    template: str
    projects: list | None
    case_studies: list | None
    public_slug: str | None
    is_published: bool
    created_at: datetime
