from __future__ import annotations

from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field

from app.models.application import ApplicationStatus, ApplicationTargetType
from app.models.job import CompensationType, JobStatus, JobType


class MicroJobIn(BaseModel):
    title: str
    description: str
    job_type: JobType = JobType.MICRO_JOB
    compensation_type: CompensationType = CompensationType.PAID
    budget_min: float | None = None
    budget_max: float | None = None
    currency: str = "USD"
    duration_weeks: int | None = None
    skills_required: list[str] = Field(default_factory=list)
    location: str | None = None
    remote: bool = True
    company_name: str | None = None
    tags: list[str] = Field(default_factory=list)
    deadline: datetime | None = None


class MicroJobOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    posted_by: UUID
    title: str
    description: str
    job_type: JobType
    status: JobStatus
    compensation_type: CompensationType
    budget_min: float | None
    budget_max: float | None
    currency: str
    duration_weeks: int | None
    skills_required: list | None
    location: str | None
    remote: bool
    company_name: str | None
    tags: list | None
    deadline: datetime | None
    created_at: datetime


class InternshipIn(BaseModel):
    title: str
    description: str
    company_name: str
    role_track: str | None = None
    stipend: float | None = None
    duration_months: int | None = None
    skills_required: list[str] = Field(default_factory=list)
    location: str | None = None
    remote: bool = True
    perks: list[str] = Field(default_factory=list)
    deadline: datetime | None = None


class InternshipOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    posted_by: UUID
    title: str
    description: str
    company_name: str
    role_track: str | None
    stipend: float | None
    duration_months: int | None
    skills_required: list | None
    location: str | None
    remote: bool
    perks: list | None
    status: JobStatus
    deadline: datetime | None
    created_at: datetime


class ApplicationIn(BaseModel):
    target_type: ApplicationTargetType
    target_id: UUID
    proposal: str | None = None
    portfolio_url: str | None = None


class ApplicationOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    user_id: UUID
    target_type: ApplicationTargetType
    target_id: UUID
    status: ApplicationStatus
    proposal: str | None
    match_score: float | None
    portfolio_url: str | None
    created_at: datetime


class JobMatchOut(BaseModel):
    job: MicroJobOut
    score: float
    reasons: list[str]
