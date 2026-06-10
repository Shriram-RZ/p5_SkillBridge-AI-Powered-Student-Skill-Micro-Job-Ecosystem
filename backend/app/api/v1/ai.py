from __future__ import annotations

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

from app.api.deps import CurrentUser
from app.prompts import (
    interview_feedback_prompt,
    interview_question_prompt,
    proposal_prompt,
)
from app.services.ai_service import AIServiceError, ai_service

router = APIRouter(prefix="/ai", tags=["ai"])


class InterviewQuestionIn(BaseModel):
    role: str
    kind: str = Field(default="behavioral", pattern="^(behavioral|technical|coding|hr|system_design)$")
    level: str = "junior"


class InterviewFeedbackIn(BaseModel):
    question: str
    answer: str


class StartupIdeaIn(BaseModel):
    interests: list[str] = []
    skills: list[str] = []


class HackathonMatchIn(BaseModel):
    theme: str
    available_roles: list[str] = []


class CodingChallengeIn(BaseModel):
    topic: str
    difficulty: str = "medium"


@router.post("/interview/question")
async def interview_question(payload: InterviewQuestionIn, _user: CurrentUser) -> dict:
    try:
        return await ai_service.generate_json(  # type: ignore[return-value]
            interview_question_prompt(role=payload.role, kind=payload.kind, level=payload.level),
            temperature=0.7,
        )
    except AIServiceError as exc:
        raise HTTPException(status_code=502, detail=str(exc)) from exc


@router.post("/interview/feedback")
async def interview_feedback(payload: InterviewFeedbackIn, _user: CurrentUser) -> dict:
    try:
        return await ai_service.generate_json(  # type: ignore[return-value]
            interview_feedback_prompt(question=payload.question, answer=payload.answer),
            temperature=0.4,
        )
    except AIServiceError as exc:
        raise HTTPException(status_code=502, detail=str(exc)) from exc


@router.post("/startup-idea")
async def startup_idea(payload: StartupIdeaIn, _user: CurrentUser) -> dict:
    prompt = f"""Generate 3 fresh, feasible startup ideas for a student with:
Interests: {payload.interests}
Skills: {payload.skills}

Return JSON: {{ "ideas": [{{ "name": "...", "tagline": "...", "problem": "...", "solution": "...", "first_users": "...", "mvp_stack": [...], "weekend_milestone": "..." }}] }}
"""
    try:
        return await ai_service.generate_json(prompt, temperature=0.85)  # type: ignore[return-value]
    except AIServiceError as exc:
        raise HTTPException(status_code=502, detail=str(exc)) from exc


@router.post("/hackathon-match")
async def hackathon_match(payload: HackathonMatchIn, _user: CurrentUser) -> dict:
    prompt = f"""Suggest the ideal teammate profile for a hackathon.
Theme: {payload.theme}
Roles already filled: {payload.available_roles}
Return JSON: {{ "ideal_teammate": {{ "role": "...", "skills": [...], "personality": "...", "icebreaker_question": "..." }}, "team_strategy": "..." }}
"""
    try:
        return await ai_service.generate_json(prompt, temperature=0.6)  # type: ignore[return-value]
    except AIServiceError as exc:
        raise HTTPException(status_code=502, detail=str(exc)) from exc


@router.post("/coding-challenge")
async def coding_challenge(payload: CodingChallengeIn, _user: CurrentUser) -> dict:
    prompt = f"""Create a {payload.difficulty} coding challenge on {payload.topic}.
Return JSON: {{ "title": "...", "story": "...", "input_format": "...", "output_format": "...", "examples": [{{ "input": "...", "output": "..." }}], "constraints": [...], "hints": [...] }}
"""
    try:
        return await ai_service.generate_json(prompt, temperature=0.6)  # type: ignore[return-value]
    except AIServiceError as exc:
        raise HTTPException(status_code=502, detail=str(exc)) from exc


class ProposalIn(BaseModel):
    job: dict
    student: dict


@router.post("/proposal")
async def proposal(payload: ProposalIn, _user: CurrentUser) -> dict:
    try:
        return await ai_service.generate_json(  # type: ignore[return-value]
            proposal_prompt(student=payload.student, job=payload.job),
            temperature=0.6,
        )
    except AIServiceError as exc:
        raise HTTPException(status_code=502, detail=str(exc)) from exc
