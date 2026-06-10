from __future__ import annotations

import uuid
from datetime import datetime
from enum import Enum

from sqlalchemy import Boolean, DateTime, Enum as SAEnum, Float, ForeignKey, Integer, String, Text, func
from sqlalchemy.dialects.postgresql import JSONB, UUID
from sqlalchemy.orm import Mapped, mapped_column

from app.core.database import Base


class JobType(str, Enum):
    MICRO_JOB = "micro_job"
    INTERNSHIP = "internship"
    GIG = "gig"
    HACKATHON = "hackathon"
    COLLAB = "collab"


class JobStatus(str, Enum):
    OPEN = "open"
    CLOSED = "closed"
    DRAFT = "draft"


class CompensationType(str, Enum):
    PAID = "paid"
    UNPAID = "unpaid"
    EQUITY = "equity"
    STIPEND = "stipend"


class MicroJob(Base):
    __tablename__ = "micro_jobs"

    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    posted_by: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), index=True
    )
    title: Mapped[str] = mapped_column(String(200), nullable=False)
    description: Mapped[str] = mapped_column(Text, nullable=False)
    job_type: Mapped[JobType] = mapped_column(SAEnum(JobType), default=JobType.MICRO_JOB)
    status: Mapped[JobStatus] = mapped_column(SAEnum(JobStatus), default=JobStatus.OPEN)
    compensation_type: Mapped[CompensationType] = mapped_column(
        SAEnum(CompensationType), default=CompensationType.PAID
    )
    budget_min: Mapped[float | None] = mapped_column(Float)
    budget_max: Mapped[float | None] = mapped_column(Float)
    currency: Mapped[str] = mapped_column(String(8), default="USD")
    duration_weeks: Mapped[int | None] = mapped_column(Integer)
    skills_required: Mapped[list | None] = mapped_column(JSONB, default=list)
    location: Mapped[str | None] = mapped_column(String(120))
    remote: Mapped[bool] = mapped_column(Boolean, default=True)
    company_name: Mapped[str | None] = mapped_column(String(200))
    tags: Mapped[list | None] = mapped_column(JSONB, default=list)
    deadline: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())


class Internship(Base):
    __tablename__ = "internships"

    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    posted_by: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), index=True
    )
    title: Mapped[str] = mapped_column(String(200), nullable=False)
    description: Mapped[str] = mapped_column(Text, nullable=False)
    company_name: Mapped[str] = mapped_column(String(200), nullable=False)
    role_track: Mapped[str | None] = mapped_column(String(120))
    stipend: Mapped[float | None] = mapped_column(Float)
    duration_months: Mapped[int | None] = mapped_column(Integer)
    skills_required: Mapped[list | None] = mapped_column(JSONB, default=list)
    location: Mapped[str | None] = mapped_column(String(120))
    remote: Mapped[bool] = mapped_column(Boolean, default=True)
    perks: Mapped[list | None] = mapped_column(JSONB, default=list)
    status: Mapped[JobStatus] = mapped_column(SAEnum(JobStatus), default=JobStatus.OPEN)
    deadline: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
