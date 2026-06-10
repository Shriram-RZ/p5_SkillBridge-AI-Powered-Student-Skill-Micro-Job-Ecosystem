from __future__ import annotations

from uuid import UUID

from fastapi import APIRouter, HTTPException, status
from pydantic import BaseModel, ConfigDict
from sqlalchemy import select

from app.api.deps import CurrentUser, DBSession
from app.models.collaboration import Collaboration, CollaborationMember

router = APIRouter(prefix="/collaborations", tags=["collaboration"])


class CollaborationIn(BaseModel):
    name: str
    description: str | None = None
    kind: str = "project"
    looking_for: list[str] = []
    tags: list[str] = []


class CollaborationOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: UUID
    owner_id: UUID
    name: str
    description: str | None
    kind: str
    looking_for: list | None
    tags: list | None
    member_count: int = 0


@router.get("", response_model=list[CollaborationOut])
def list_collabs(db: DBSession) -> list[CollaborationOut]:
    rows = db.scalars(select(Collaboration).order_by(Collaboration.created_at.desc()).limit(60)).all()
    out: list[CollaborationOut] = []
    for r in rows:
        c = CollaborationOut.model_validate(r)
        c.member_count = len(r.members)
        out.append(c)
    return out


@router.post("", response_model=CollaborationOut, status_code=status.HTTP_201_CREATED)
def create_collab(payload: CollaborationIn, current_user: CurrentUser, db: DBSession) -> CollaborationOut:
    collab = Collaboration(owner_id=current_user.id, **payload.model_dump())
    db.add(collab)
    db.flush()
    db.add(CollaborationMember(collaboration_id=collab.id, user_id=current_user.id, role="owner"))
    db.commit()
    db.refresh(collab)
    out = CollaborationOut.model_validate(collab)
    out.member_count = 1
    return out


@router.post("/{collab_id}/join", response_model=CollaborationOut)
def join_collab(collab_id: UUID, current_user: CurrentUser, db: DBSession) -> CollaborationOut:
    collab = db.get(Collaboration, collab_id)
    if not collab:
        raise HTTPException(status_code=404, detail="Collaboration not found")
    already = db.scalar(
        select(CollaborationMember).where(
            CollaborationMember.collaboration_id == collab.id,
            CollaborationMember.user_id == current_user.id,
        )
    )
    if not already:
        db.add(CollaborationMember(collaboration_id=collab.id, user_id=current_user.id))
        db.commit()
    db.refresh(collab)
    out = CollaborationOut.model_validate(collab)
    out.member_count = len(collab.members)
    return out
