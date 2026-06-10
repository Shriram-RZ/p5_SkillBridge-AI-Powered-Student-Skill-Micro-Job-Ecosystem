from __future__ import annotations

from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field, HttpUrl


class StudentProfileIn(BaseModel):
    headline: str | None = Field(default=None, max_length=200)
    bio: str | None = None
    university: str | None = None
    major: str | None = None
    graduation_year: int | None = None
    location: str | None = None
    github_url: HttpUrl | None = None
    linkedin_url: HttpUrl | None = None
    website_url: HttpUrl | None = None
    target_role: str | None = None
    skills: list[str] | None = None
    interests: list[str] | None = None
    availability_hours: int | None = None


class StudentProfileOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    user_id: UUID
    headline: str | None
    bio: str | None
    university: str | None
    major: str | None
    graduation_year: int | None
    location: str | None
    github_url: str | None
    linkedin_url: str | None
    website_url: str | None
    target_role: str | None
    skills: list | None
    interests: list | None
    availability_hours: int | None


class StartupProfileIn(BaseModel):
    company_name: str
    tagline: str | None = None
    description: str | None = None
    industry: str | None = None
    stage: str | None = None
    website: HttpUrl | None = None
    location: str | None = None
    team_size: int | None = None


class StartupProfileOut(StartupProfileIn):
    model_config = ConfigDict(from_attributes=True)
    id: UUID
    user_id: UUID
    logo_url: str | None = None
