from __future__ import annotations

import json
from uuid import UUID

from fastapi import APIRouter, HTTPException, status
from fastapi.responses import StreamingResponse
from sqlalchemy import select

from app.api.deps import CurrentUser, DBSession
from app.models.chat import ChatMessage, ChatSession
from app.prompts import study_assistant_system
from app.schemas.chat import ChatMessageIn, ChatMessageOut, ChatSessionOut, ChatStartIn
from app.services.ai_service import AIServiceError, ai_service

router = APIRouter(prefix="/chat", tags=["chat"])

KIND_SYSTEM = {
    "study": study_assistant_system,
    "mentor": "You are SkillBridge AI Mentor — a friendly senior who has shipped real products and gives short, specific advice.",
    "interview": "You are SkillBridge AI Interview Coach — run a mock interview, ask one question at a time, and give a brief assessment after each answer.",
    "proposal": "You are SkillBridge AI Proposal Writer — help craft compelling freelance proposals; ask for missing info before writing.",
}


@router.get("/sessions", response_model=list[ChatSessionOut])
def list_sessions(current_user: CurrentUser, db: DBSession) -> list[ChatSessionOut]:
    rows = db.scalars(
        select(ChatSession).where(ChatSession.user_id == current_user.id).order_by(ChatSession.created_at.desc())
    ).all()
    return [ChatSessionOut.model_validate(r) for r in rows]


@router.post("/sessions", response_model=ChatSessionOut, status_code=status.HTTP_201_CREATED)
def create_session(payload: ChatStartIn, current_user: CurrentUser, db: DBSession) -> ChatSessionOut:
    session = ChatSession(
        user_id=current_user.id,
        title=payload.title or "New chat",
        kind=payload.kind,
    )
    db.add(session)
    db.commit()
    db.refresh(session)
    return ChatSessionOut.model_validate(session)


@router.get("/sessions/{session_id}", response_model=ChatSessionOut)
def get_session(session_id: UUID, current_user: CurrentUser, db: DBSession) -> ChatSessionOut:
    session = db.get(ChatSession, session_id)
    if not session or session.user_id != current_user.id:
        raise HTTPException(status_code=404, detail="Session not found")
    return ChatSessionOut.model_validate(session)


@router.post("/sessions/{session_id}/messages", response_model=ChatMessageOut)
async def send_message(
    session_id: UUID,
    payload: ChatMessageIn,
    current_user: CurrentUser,
    db: DBSession,
) -> ChatMessageOut:
    session = db.get(ChatSession, session_id)
    if not session or session.user_id != current_user.id:
        raise HTTPException(status_code=404, detail="Session not found")

    user_msg = ChatMessage(session_id=session.id, role="user", content=payload.content)
    db.add(user_msg)
    db.commit()
    db.refresh(user_msg)

    history = db.scalars(
        select(ChatMessage)
        .where(ChatMessage.session_id == session.id)
        .order_by(ChatMessage.created_at.desc())
        .limit(12)
    ).all()
    history.reverse()
    transcript = "\n".join(f"{m.role.upper()}: {m.content}" for m in history)

    system = KIND_SYSTEM.get(session.kind, study_assistant_system)
    try:
        reply = await ai_service.generate(transcript, system=system, temperature=0.7)
    except AIServiceError as exc:
        raise HTTPException(status_code=status.HTTP_502_BAD_GATEWAY, detail=str(exc)) from exc

    assistant_msg = ChatMessage(session_id=session.id, role="assistant", content=reply or "")
    db.add(assistant_msg)
    db.commit()
    db.refresh(assistant_msg)
    return ChatMessageOut.model_validate(assistant_msg)


@router.post("/sessions/{session_id}/stream")
async def stream_message(
    session_id: UUID,
    payload: ChatMessageIn,
    current_user: CurrentUser,
    db: DBSession,
):
    session = db.get(ChatSession, session_id)
    if not session or session.user_id != current_user.id:
        raise HTTPException(status_code=404, detail="Session not found")

    db.add(ChatMessage(session_id=session.id, role="user", content=payload.content))
    db.commit()

    history = db.scalars(
        select(ChatMessage)
        .where(ChatMessage.session_id == session.id)
        .order_by(ChatMessage.created_at.desc())
        .limit(12)
    ).all()
    history.reverse()
    transcript = "\n".join(f"{m.role.upper()}: {m.content}" for m in history)
    system = KIND_SYSTEM.get(session.kind, study_assistant_system)

    async def generator():
        full = []
        try:
            async for chunk in ai_service.stream(transcript, system=system):
                full.append(chunk)
                yield f"data: {json.dumps({'delta': chunk})}\n\n"
        except AIServiceError as exc:
            yield f"data: {json.dumps({'error': str(exc)})}\n\n"
            yield "data: [DONE]\n\n"
            return
        # Persist final message after stream completes
        with db.begin_nested():
            db.add(ChatMessage(session_id=session.id, role="assistant", content="".join(full)))
        db.commit()
        yield "data: [DONE]\n\n"

    return StreamingResponse(generator(), media_type="text/event-stream")
