from __future__ import annotations

from uuid import UUID

from fastapi import APIRouter, HTTPException, Response, status
from sqlalchemy import select

from app.api.deps import CurrentUser, DBSession
from app.core.config import settings
from app.core.security import (
    create_access_token,
    create_password_reset_token,
    create_refresh_token,
    decode_token,
    hash_password,
    verify_password,
)
from app.models.user import StudentProfile, StartupProfile, User, UserRole
from app.schemas.auth import (
    AuthResponse,
    ForgotPasswordIn,
    LoginIn,
    RefreshIn,
    ResetPasswordIn,
    SignupIn,
    TokenPair,
    UserOut,
)

router = APIRouter(prefix="/auth", tags=["auth"])


def _set_auth_cookies(response: Response, tokens: TokenPair) -> None:
    secure = settings.ENVIRONMENT == "production"
    response.set_cookie(
        "sb_access",
        tokens.access_token,
        httponly=True,
        secure=secure,
        samesite="lax",
        max_age=settings.JWT_ACCESS_EXPIRES_MIN * 60,
        path="/",
    )
    response.set_cookie(
        "sb_refresh",
        tokens.refresh_token,
        httponly=True,
        secure=secure,
        samesite="lax",
        max_age=settings.JWT_REFRESH_EXPIRES_DAYS * 86400,
        path="/",
    )


def _issue_tokens(user: User) -> TokenPair:
    return TokenPair(
        access_token=create_access_token(user.id, extra={"role": user.role.value}),
        refresh_token=create_refresh_token(user.id),
    )


@router.post("/signup", response_model=AuthResponse, status_code=status.HTTP_201_CREATED)
def signup(payload: SignupIn, db: DBSession, response: Response) -> AuthResponse:
    existing = db.scalar(select(User).where(User.email == payload.email.lower()))
    if existing:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Email already registered")

    user = User(
        email=payload.email.lower(),
        password_hash=hash_password(payload.password),
        full_name=payload.full_name,
        role=payload.role,
    )
    db.add(user)
    db.flush()

    if payload.role == UserRole.STUDENT:
        db.add(StudentProfile(user_id=user.id))
    elif payload.role in (UserRole.STARTUP, UserRole.BUSINESS, UserRole.RECRUITER):
        db.add(StartupProfile(user_id=user.id, company_name=payload.full_name))

    db.commit()
    db.refresh(user)

    tokens = _issue_tokens(user)
    _set_auth_cookies(response, tokens)
    return AuthResponse(user=UserOut.model_validate(user), tokens=tokens)


@router.post("/login", response_model=AuthResponse)
def login(payload: LoginIn, db: DBSession, response: Response) -> AuthResponse:
    user = db.scalar(select(User).where(User.email == payload.email.lower()))
    if not user or not verify_password(payload.password, user.password_hash):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid email or password")
    if not user.is_active:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Account is disabled")

    tokens = _issue_tokens(user)
    _set_auth_cookies(response, tokens)
    return AuthResponse(user=UserOut.model_validate(user), tokens=tokens)


@router.post("/logout", status_code=status.HTTP_204_NO_CONTENT)
def logout(response: Response) -> Response:
    response.delete_cookie("sb_access", path="/")
    response.delete_cookie("sb_refresh", path="/")
    return Response(status_code=status.HTTP_204_NO_CONTENT)


@router.post("/refresh", response_model=TokenPair)
def refresh(payload: RefreshIn, db: DBSession, response: Response) -> TokenPair:
    try:
        decoded = decode_token(payload.refresh_token)
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail=str(exc)) from exc

    if decoded.get("type") != "refresh":
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Wrong token type")

    user = db.get(User, UUID(decoded["sub"]))
    if not user or not user.is_active:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="User not found")

    tokens = _issue_tokens(user)
    _set_auth_cookies(response, tokens)
    return tokens


@router.post("/forgot-password")
def forgot_password(payload: ForgotPasswordIn, db: DBSession) -> dict:
    user = db.scalar(select(User).where(User.email == payload.email.lower()))
    # Always return success to avoid email enumeration.
    if user:
        token = create_password_reset_token(user.id)
        # In production: send via email provider. For now we surface it on success.
        return {"message": "If the email exists, a reset link has been sent.", "reset_token": token}
    return {"message": "If the email exists, a reset link has been sent."}


@router.post("/reset-password", status_code=status.HTTP_204_NO_CONTENT)
def reset_password(payload: ResetPasswordIn, db: DBSession) -> Response:
    try:
        decoded = decode_token(payload.token)
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(exc)) from exc

    if decoded.get("type") != "reset":
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid reset token")

    user = db.get(User, UUID(decoded["sub"]))
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")

    user.password_hash = hash_password(payload.password)
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)


@router.get("/me", response_model=UserOut)
def me(current_user: CurrentUser) -> UserOut:
    return UserOut.model_validate(current_user)
