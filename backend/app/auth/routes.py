"""
Auth Routes Module.

API endpoints for authentication:
- POST /auth/signup     - Register a new user account
- POST /auth/login      - Authenticate and receive JWT tokens
- POST /auth/refresh    - Get a new access token using refresh token
- POST /auth/logout     - Revoke refresh tokens (requires auth)
- GET  /auth/me         - Get current authenticated user profile
"""

from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.auth.dependencies import get_current_user
from app.auth.models import User
from app.auth.schemas import (
    ChangePasswordRequest,
    LoginRequest,
    NotificationSettingsRequest,
    PrivacySettingsRequest,
    RefreshTokenRequest,
    SignupRequest,
    UpdateProfileRequest,
)
from app.auth.service import (
    authenticate_user,
    change_user_password,
    create_user,
    generate_tokens,
    refresh_access_token,
    revoke_user_tokens,
    update_notification_settings,
    update_privacy_settings,
    update_user_profile,
)
from app.common.response import APIResponse
from app.core.database import get_db

router = APIRouter(prefix="/auth", tags=["Authentication"])


@router.post("/signup", summary="Register a new user account")
async def signup(
    request: SignupRequest,
    db: AsyncSession = Depends(get_db),
):
    """
    Create a new user account with the specified credentials.

    Validates username format, email format, and password strength
    before creating the account. Returns the created user profile
    on success.

    **Validation Rules:**
    - Username: 3-20 characters, letters/numbers/underscores only
    - Email: Must be a valid email format
    - Password: Minimum 8 characters, 1 uppercase, 1 lowercase, 1 number
    """
    user = await create_user(
        db=db,
        username=request.username,
        email=request.email,
        password=request.password,
    )

    return APIResponse.created(
        data={
            "user": {
                "id": user.id,
                "username": user.username,
                "email": user.email,
                "xp": user.xp,
                "coins": user.coins,
                "is_active": user.is_active,
                "last_login": user.last_login.isoformat() if user.last_login else None,
                "created_at": user.created_at.isoformat() if user.created_at else None,
                "updated_at": user.updated_at.isoformat() if user.updated_at else None,
            }
        },
        message="User registered successfully",
    )


@router.post("/login", summary="Authenticate and receive JWT tokens")
async def login(
    request: LoginRequest,
    db: AsyncSession = Depends(get_db),
):
    """
    Authenticate with username/email and password.

    Returns a JWT access token (short-lived) and refresh token (long-lived)
    along with the authenticated user's profile.

    **Note:** Both access and refresh tokens are JWT Bearer tokens.
    Use the access token for API authorization; use the refresh token
    to obtain new access tokens when they expire.
    """
    user = await authenticate_user(
        db=db,
        credential=request.credential,
        password=request.password,
    )

    access_token, refresh_token, expires_in = await generate_tokens(db=db, user=user)

    return APIResponse.success(
        data={
            "access_token": access_token,
            "refresh_token": refresh_token,
            "token_type": "bearer",
            "expires_in": expires_in,
            "user": {
                "id": user.id,
                "username": user.username,
                "email": user.email,
                "xp": user.xp,
                "coins": user.coins,
                "is_active": user.is_active,
                "last_login": user.last_login.isoformat() if user.last_login else None,
                "created_at": user.created_at.isoformat() if user.created_at else None,
                "updated_at": user.updated_at.isoformat() if user.updated_at else None,
            },
        },
        message="Login successful",
    )


@router.post("/refresh", summary="Get new access token using refresh token")
async def refresh(
    request: RefreshTokenRequest,
    db: AsyncSession = Depends(get_db),
):
    """
    Obtain a new access token by providing a valid refresh token.

    Implements **token rotation**: the old refresh token is revoked
    and a new refresh token is issued alongside the new access token.

    Refresh tokens have a lifespan of 7 days (configurable) and can
    be used multiple times until expired or revoked.
    """
    new_access_token, new_refresh_token, expires_in = await refresh_access_token(
        db=db,
        refresh_token=request.refresh_token,
    )

    return APIResponse.success(
        data={
            "access_token": new_access_token,
            "refresh_token": new_refresh_token,
            "token_type": "bearer",
            "expires_in": expires_in,
        },
        message="Token refreshed successfully",
    )


@router.post("/logout", summary="Revoke all refresh tokens (logout)")
async def logout(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """
    Logout by revoking all active refresh tokens for the current user.

    This invalidates all existing sessions. The access token itself
    remains valid until it expires, but clients should discard it.

    Requires authentication (valid access token in Authorization header).
    """
    await revoke_user_tokens(db=db, user_id=current_user.id)

    return APIResponse.success(
        data=None,
        message="Successfully logged out. All sessions have been terminated.",
    )


@router.get("/me", summary="Get current authenticated user profile")
async def get_me(
    current_user: User = Depends(get_current_user),
):
    """
    Retrieve the profile of the currently authenticated user.

    Requires a valid access token in the Authorization header.

    Returns the user's profile including ID, username, email,
    XP, coins, and account timestamps.
    """
    return APIResponse.success(
        data={
            "user": {
                "id": current_user.id,
                "username": current_user.username,
                "email": current_user.email,
                "xp": current_user.xp,
                "coins": current_user.coins,
                "is_active": current_user.is_active,
                "last_login": current_user.last_login.isoformat()
                if current_user.last_login
                else None,
                "created_at": current_user.created_at.isoformat()
                if current_user.created_at
                else None,
                "updated_at": current_user.updated_at.isoformat()
                if current_user.updated_at
                else None,
            }
        },
        message="User profile retrieved successfully",
    )


@router.put("/me", summary="Update current user profile")
async def update_me(
    request: UpdateProfileRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Update the authenticated user's profile (username, email)."""
    user = await update_user_profile(
        db=db,
        user=current_user,
        username=request.username,
        email=request.email,
    )
    return APIResponse.success(
        data={
            "user": {
                "id": user.id,
                "username": user.username,
                "email": user.email,
                "xp": user.xp,
                "coins": user.coins,
                "is_active": user.is_active,
                "last_login": user.last_login.isoformat() if user.last_login else None,
                "created_at": user.created_at.isoformat() if user.created_at else None,
                "updated_at": user.updated_at.isoformat() if user.updated_at else None,
            }
        },
        message="Profile updated successfully",
    )


@router.post("/change-password", summary="Change account password")
async def change_password(
    request: ChangePasswordRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Change the authenticated user's password."""
    await change_user_password(
        db=db,
        user=current_user,
        current_password=request.current_password,
        new_password=request.new_password,
    )
    return APIResponse.success(
        data=None,
        message="Password changed successfully",
    )


@router.put("/notifications", summary="Update notification preferences")
async def update_notifications(
    request: NotificationSettingsRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Update notification preferences for the authenticated user."""
    await update_notification_settings(
        db=db,
        user=current_user,
        mission_updates=request.mission_updates,
        achievement_alerts=request.achievement_alerts,
        leaderboard_updates=request.leaderboard_updates,
        security_alerts=request.security_alerts,
    )
    return APIResponse.success(
        data=None,
        message="Notification preferences updated",
    )


@router.put("/privacy", summary="Update privacy settings")
async def update_privacy(
    request: PrivacySettingsRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Update privacy settings for the authenticated user."""
    await update_privacy_settings(
        db=db,
        user=current_user,
        profile_visibility=request.profile_visibility,
        online_status=request.online_status,
        activity_sharing=request.activity_sharing,
    )
    return APIResponse.success(
        data=None,
        message="Privacy settings updated",
    )

