from __future__ import annotations

from uuid import UUID

from fastapi import APIRouter, HTTPException, Query, status
from sqlalchemy import select

from app.api.deps import CurrentUser, DBSession
from app.models.application import Application, ApplicationTargetType
from app.models.job import Internship, JobStatus, MicroJob
from app.prompts import job_match_prompt, proposal_prompt
from app.schemas.job import (
    ApplicationIn,
    ApplicationOut,
    InternshipIn,
    InternshipOut,
    JobMatchOut,
    MicroJobIn,
    MicroJobOut,
)
from app.services.ai_service import AIServiceError, ai_service

router = APIRouter(prefix="/jobs", tags=["jobs"])


def _serialize_job(job: MicroJob) -> dict:
    return {
        "id": str(job.id),
        "title": job.title,
        "description": job.description,
        "skills_required": job.skills_required or [],
    }


def _serialize_student(user, profile) -> dict:
    return {
        "name": user.full_name,
        "headline": getattr(profile, "headline", None),
        "skills": getattr(profile, "skills", []) or [],
        "interests": getattr(profile, "interests", []) or [],
        "target_role": getattr(profile, "target_role", None),
        "bio": getattr(profile, "bio", None),
    }


# --------- Micro jobs ---------


@router.get("", response_model=list[MicroJobOut])
def list_jobs(
    db: DBSession,
    q: str | None = None,
    skill: str | None = None,
    remote: bool | None = None,
    limit: int = Query(50, le=100),
) -> list[MicroJobOut]:
    stmt = select(MicroJob).where(MicroJob.status == JobStatus.OPEN)
    if q:
        like = f"%{q.lower()}%"
        stmt = stmt.where(MicroJob.title.ilike(like) | MicroJob.description.ilike(like))
    if remote is not None:
        stmt = stmt.where(MicroJob.remote == remote)
    rows = db.scalars(stmt.order_by(MicroJob.created_at.desc()).limit(limit)).all()
    if skill:
        rows = [r for r in rows if any(skill.lower() in (s or "").lower() for s in (r.skills_required or []))]
    return [MicroJobOut.model_validate(r) for r in rows]


@router.post("", response_model=MicroJobOut, status_code=status.HTTP_201_CREATED)
def create_job(payload: MicroJobIn, current_user: CurrentUser, db: DBSession) -> MicroJobOut:
    job = MicroJob(posted_by=current_user.id, **payload.model_dump())
    db.add(job)
    db.commit()
    db.refresh(job)
    return MicroJobOut.model_validate(job)


@router.get("/{job_id}", response_model=MicroJobOut)
def get_job(job_id: UUID, db: DBSession) -> MicroJobOut:
    job = db.get(MicroJob, job_id)
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    return MicroJobOut.model_validate(job)


# --------- Internships ---------


@router.get("/internships/list", response_model=list[InternshipOut])
def list_internships(db: DBSession, limit: int = Query(50, le=100)) -> list[InternshipOut]:
    rows = db.scalars(
        select(Internship).where(Internship.status == JobStatus.OPEN).order_by(Internship.created_at.desc()).limit(limit)
    ).all()
    return [InternshipOut.model_validate(r) for r in rows]


@router.post("/internships", response_model=InternshipOut, status_code=status.HTTP_201_CREATED)
def create_internship(payload: InternshipIn, current_user: CurrentUser, db: DBSession) -> InternshipOut:
    intern = Internship(posted_by=current_user.id, **payload.model_dump())
    db.add(intern)
    db.commit()
    db.refresh(intern)
    return InternshipOut.model_validate(intern)


# --------- Matching ---------


@router.get("/matches/me", response_model=list[JobMatchOut])
async def my_matches(current_user: CurrentUser, db: DBSession) -> list[JobMatchOut]:
    jobs = db.scalars(
        select(MicroJob).where(MicroJob.status == JobStatus.OPEN).order_by(MicroJob.created_at.desc()).limit(30)
    ).all()
    if not jobs:
        return []

    student = _serialize_student(current_user, current_user.student_profile)
    job_payload = [_serialize_job(j) for j in jobs]

    try:
        data = await ai_service.generate_json(
            job_match_prompt(student_profile=student, jobs=job_payload),
            temperature=0.3,
        )
    except AIServiceError:
        # graceful fallback: rank by simple skill overlap
        skills = {s.lower() for s in (student.get("skills") or [])}
        ranked = []
        for j in jobs:
            req = {s.lower() for s in (j.skills_required or [])}
            overlap = len(skills & req)
            score = round(min(100, 40 + overlap * 15))
            ranked.append((score, j, ["heuristic skill overlap"]))
        ranked.sort(key=lambda x: -x[0])
        return [
            JobMatchOut(job=MicroJobOut.model_validate(j), score=float(s), reasons=r)
            for s, j, r in ranked[:10]
        ]

    matches_data = data.get("matches", []) if isinstance(data, dict) else []
    by_id = {str(j.id): j for j in jobs}
    out: list[JobMatchOut] = []
    for m in matches_data:
        job = by_id.get(str(m.get("job_id")))
        if not job:
            continue
        out.append(
            JobMatchOut(
                job=MicroJobOut.model_validate(job),
                score=float(m.get("score", 0)),
                reasons=list(m.get("reasons") or []),
            )
        )
    return out[:10]


# --------- Applications ---------


@router.post("/applications", response_model=ApplicationOut, status_code=status.HTTP_201_CREATED)
async def apply(
    payload: ApplicationIn,
    current_user: CurrentUser,
    db: DBSession,
) -> ApplicationOut:
    if payload.target_type == ApplicationTargetType.MICRO_JOB:
        target = db.get(MicroJob, payload.target_id)
    else:
        target = db.get(Internship, payload.target_id)
    if not target:
        raise HTTPException(status_code=404, detail="Opportunity not found")

    proposal = payload.proposal
    if not proposal:
        try:
            data = await ai_service.generate_json(
                proposal_prompt(
                    student=_serialize_student(current_user, current_user.student_profile),
                    job={"title": target.title, "description": target.description},
                ),
                temperature=0.6,
            )
            if isinstance(data, dict):
                proposal = data.get("proposal")
        except AIServiceError:
            pass

    application = Application(
        user_id=current_user.id,
        target_type=payload.target_type,
        target_id=payload.target_id,
        proposal=proposal,
        portfolio_url=payload.portfolio_url,
    )
    db.add(application)
    current_user.xp += 10
    db.commit()
    db.refresh(application)
    return ApplicationOut.model_validate(application)


@router.get("/applications/me", response_model=list[ApplicationOut])
def my_applications(current_user: CurrentUser, db: DBSession) -> list[ApplicationOut]:
    rows = db.scalars(
        select(Application)
        .where(Application.user_id == current_user.id)
        .order_by(Application.created_at.desc())
    ).all()
    return [ApplicationOut.model_validate(r) for r in rows]
