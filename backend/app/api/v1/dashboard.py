from __future__ import annotations

from fastapi import APIRouter
from sqlalchemy import select, func

from app.api.deps import CurrentUser, DBSession
from app.models.application import Application
from app.models.achievement import Achievement, LearningProgress
from app.models.notification import Notification
from app.models.skill import SkillAnalysis

router = APIRouter(prefix="/dashboard", tags=["dashboard"])


@router.get("/overview")
def overview(current_user: CurrentUser, db: DBSession) -> dict:
    latest_skill = db.scalar(
        select(SkillAnalysis)
        .where(SkillAnalysis.user_id == current_user.id)
        .order_by(SkillAnalysis.created_at.desc())
    )
    apps_count = db.scalar(
        select(func.count(Application.id)).where(Application.user_id == current_user.id)
    ) or 0
    achievements = db.scalars(
        select(Achievement).where(Achievement.user_id == current_user.id).order_by(Achievement.unlocked_at.desc())
    ).all()
    learning = db.scalars(
        select(LearningProgress).where(LearningProgress.user_id == current_user.id).order_by(LearningProgress.updated_at.desc())
    ).all()
    notifications = db.scalars(
        select(Notification).where(Notification.user_id == current_user.id, Notification.read.is_(False))
        .order_by(Notification.created_at.desc())
        .limit(20)
    ).all()

    return {
        "user": {
            "id": str(current_user.id),
            "full_name": current_user.full_name,
            "xp": current_user.xp,
            "level": current_user.level,
            "streak_days": current_user.streak_days,
        },
        "skill": {
            "overall_score": latest_skill.overall_score if latest_skill else 0,
            "job_readiness": latest_skill.job_readiness if latest_skill else 0,
            "radar": latest_skill.radar if latest_skill else None,
        },
        "applications_sent": apps_count,
        "achievements": [
            {
                "code": a.code,
                "title": a.title,
                "icon": a.icon,
                "unlocked_at": a.unlocked_at.isoformat(),
            }
            for a in achievements[:8]
        ],
        "learning_progress": [
            {"skill": l.skill, "progress": l.progress, "minutes_spent": l.minutes_spent}
            for l in learning[:6]
        ],
        "notifications": [
            {
                "id": str(n.id),
                "title": n.title,
                "body": n.body,
                "kind": n.kind,
                "created_at": n.created_at.isoformat(),
            }
            for n in notifications
        ],
    }
