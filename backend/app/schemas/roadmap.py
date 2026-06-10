from __future__ import annotations

from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, ConfigDict


class RoadmapIn(BaseModel):
    target_role: str
    timeframe_months: int = 6
    current_skills: list[str] | None = None
    interests: list[str] | None = None


class RoadmapStepOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    order_index: int
    title: str
    description: str | None
    category: str | None
    duration_weeks: int | None
    resources: list | None
    completed: bool


class RoadmapOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    user_id: UUID
    target_role: str
    timeframe_months: int
    summary: str | None
    milestones: list | None
    recommended_skills: list | None
    recommended_projects: list | None
    steps: list[RoadmapStepOut]
    created_at: datetime
