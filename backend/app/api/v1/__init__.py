from fastapi import APIRouter

from app.api.v1 import (
    ai,
    auth,
    chat,
    collaboration,
    dashboard,
    jobs,
    portfolio,
    roadmap,
    skill,
    users,
)

api_router = APIRouter(prefix="/api/v1")
api_router.include_router(auth.router)
api_router.include_router(users.router)
api_router.include_router(skill.router)
api_router.include_router(roadmap.router)
api_router.include_router(jobs.router)
api_router.include_router(portfolio.router)
api_router.include_router(collaboration.router)
api_router.include_router(chat.router)
api_router.include_router(ai.router)
api_router.include_router(dashboard.router)
