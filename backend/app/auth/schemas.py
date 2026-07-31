"""
Auth Schemas Module.

Pydantic v2 models for request validation and response serialization
for all authentication endpoints.
"""

import re
from datetime import datetime
from typing import Optional

from pydantic import BaseModel, EmailStr, Field, field_validator, model_validator


# --- Constants ---

USERNAME_REGEX = re.compile(r"^[a-zA-Z0-9_]+$")
USERNAME_MIN = 3
USERNAME_MAX = 20
PASSWORD_MIN = 8


# --- Validation helpers ---


def validate_username(value: str) -> str:
    """Validate username format: 3-20 chars, letters/numbers/underscores."""
    if len(value) < USERNAME_MIN or len(value) > USERNAME_MAX:
        raise ValueError(
            f"Username must be between {USERNAME_MIN} and {USERNAME_MAX} characters"
        )
    if not USERNAME_REGEX.match(value):
        raise ValueError(
            "Username must contain only letters, numbers, and underscores"
        )
    return value.lower()


def validate_password(value: str) -> str:
    """Validate password strength: 8+ chars, upper, lower, number."""
    if len(value) < PASSWORD_MIN:
        raise ValueError(
            f"Password must be at least {PASSWORD_MIN} characters long"
        )
    if not re.search(r"[A-Z]", value):
        raise ValueError(
            "Password must contain at least one uppercase letter"
        )
    if not re.search(r"[a-z]", value):
        raise ValueError(
            "Password must contain at least one lowercase letter"
        )
    if not re.search(r"\d", value):
        raise ValueError(
            "Password must contain at least one number"
        )
    return value


# --- Request Schemas ---


class SignupRequest(BaseModel):
    """Request schema for user registration."""

    username: str = Field(
        ...,
        min_length=USERNAME_MIN,
        max_length=USERNAME_MAX,
        description="Unique username (letters, numbers, underscores)",
        examples=["agent_smith"],
    )
    email: EmailStr = Field(
        ...,
        description="Valid email address",
        examples=["agent@cipher-room.io"],
    )
    password: str = Field(
        ...,
        min_length=PASSWORD_MIN,
        description="Strong password (8+ chars, upper, lower, number)",
        examples=["SecurePass1"],
    )

    @field_validator("username")
    @classmethod
    def check_username(cls, value: str) -> str:
        """Validate and normalize username."""
        return validate_username(value)

    @field_validator("password")
    @classmethod
    def check_password(cls, value: str) -> str:
        """Validate password strength."""
        return validate_password(value)


class LoginRequest(BaseModel):
    """Request schema for user login.

    Accepts either username or email as the credential identifier.
    """

    credential: str = Field(
        ...,
        min_length=1,
        description="Username or email address",
        examples=["agent_smith", "agent@cipher-room.io"],
    )
    password: str = Field(
        ...,
        min_length=1,
        description="Account password",
        examples=["SecurePass1"],
    )

    @property
    def is_email(self) -> bool:
        """Check if credential looks like an email."""
        return "@" in self.credential


class RefreshTokenRequest(BaseModel):
    """Request schema for refreshing an access token."""

    refresh_token: str = Field(
        ...,
        description="Valid refresh token from a previous login",
        examples=["eyJhbGciOiJIUzI1NiIs..."],
    )


# --- Response Schemas ---


class UserResponse(BaseModel):
    """Public user profile returned in API responses."""

    id: str = Field(..., description="UUID of the user")
    username: str = Field(..., description="Unique username")
    email: str = Field(..., description="Email address")
    xp: int = Field(..., description="Experience points")
    coins: int = Field(..., description="Virtual currency balance")
    is_active: bool = Field(..., description="Whether account is active")
    last_login: Optional[datetime] = Field(
        None, description="Last successful login timestamp"
    )
    created_at: datetime = Field(..., description="Account creation timestamp")
    updated_at: datetime = Field(..., description="Last update timestamp")

    model_config = {"from_attributes": True}


class TokenResponse(BaseModel):
    """Response schema returned after successful login or token refresh."""

    access_token: str = Field(..., description="JWT access token")
    token_type: str = Field(
        default="bearer", description="Token type (always 'bearer')"
    )
    expires_in: int = Field(
        ..., description="Access token lifetime in seconds"
    )
    user: UserResponse = Field(..., description="Authenticated user profile")


class SignupResponse(BaseModel):
    """Response schema returned after successful registration."""

    message: str = Field(
        default="User registered successfully",
        description="Success message",
    )
    user: UserResponse = Field(..., description="Created user profile")


class RefreshTokenResponse(BaseModel):
    """Response schema returned after token refresh."""

    access_token: str = Field(..., description="New JWT access token")
    token_type: str = Field(
        default="bearer", description="Token type (always 'bearer')"
    )
    expires_in: int = Field(
        ..., description="Access token lifetime in seconds"
    )


class LogoutResponse(BaseModel):
    """Response schema returned after logout."""

    message: str = Field(
        default="Successfully logged out",
        description="Success message",
    )


class MeResponse(BaseModel):
    """Response schema for the /auth/me endpoint."""

    user: UserResponse = Field(..., description="Current authenticated user")


# --- Profile Update Schemas ---

class UpdateProfileRequest(BaseModel):
    """Request schema for updating user profile."""

    username: Optional[str] = Field(
        None, min_length=USERNAME_MIN, max_length=USERNAME_MAX,
        description="New username (3-20 chars, letters/numbers/underscores)",
    )
    email: Optional[EmailStr] = Field(
        None, description="New email address",
    )

    @field_validator("username")
    @classmethod
    def check_username(cls, value: Optional[str]) -> Optional[str]:
        if value is None:
            return value
        return validate_username(value)


class ChangePasswordRequest(BaseModel):
    """Request schema for changing password."""

    current_password: str = Field(..., description="Current password")
    new_password: str = Field(
        ..., min_length=PASSWORD_MIN,
        description="New password (8+ chars, upper, lower, number)",
    )

    @field_validator("new_password")
    @classmethod
    def check_new_password(cls, value: str) -> str:
        return validate_password(value)


class NotificationSettingsRequest(BaseModel):
    """Request schema for updating notification preferences."""

    mission_updates: Optional[bool] = Field(None, description="Mission updates")
    achievement_alerts: Optional[bool] = Field(None, description="Achievement alerts")
    leaderboard_updates: Optional[bool] = Field(None, description="Leaderboard updates")
    security_alerts: Optional[bool] = Field(None, description="Security alerts")


class PrivacySettingsRequest(BaseModel):
    """Request schema for updating privacy settings."""

    profile_visibility: Optional[bool] = Field(None, description="Profile visibility (public/private)")
    online_status: Optional[bool] = Field(None, description="Show online status")
    activity_sharing: Optional[bool] = Field(None, description="Share activity")

