"""
Auth Dependencies Module.

FastAPI dependencies for authentication and authorization.
Provides reusable dependency injection for protected routes.
"""

from fastapi import Depends, Header
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from jose import JWTError
from sqlalchemy.ext.asyncio import AsyncSession

from app.auth.models import User
from app.auth.service import get_user_by_id
from app.common.exceptions import InvalidTokenException
from app.core.database import get_db
from app.core.security import decode_token, validate_token_type

# Bearer token scheme for OpenAPI docs
bearer_scheme = HTTPBearer(
    auto_error=False,
    description="Enter your JWT access token",
)


async def get_current_user(
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer_scheme),
    authorization: str | None = Header(default=None),
    db: AsyncSession = Depends(get_db),
) -> User:
    """
    FastAPI dependency to extract and validate the current authenticated user.

    Extracts the JWT from the Authorization header, decodes it,
    and returns the corresponding User object.

    Usage:
        @app.get("/protected")
        async def protected_route(
            current_user: User = Depends(get_current_user)
        ):
            return {"user": current_user.username}

    Args:
        credentials: Bearer token from HTTP Authorization header.
        authorization: Raw Authorization header string (fallback).
        db: Database session.

    Returns:
        User: The authenticated user.

    Raises:
        InvalidTokenException: If the token is missing, invalid, or expired.
    """
    # Extract token from credentials or header
    token = None
    if credentials:
        token = credentials.credentials
    elif authorization:
        # Parse "Bearer <token>"
        parts = authorization.split()
        if len(parts) == 2 and parts[0].lower() == "bearer":
            token = parts[1]

    if not token:
        raise InvalidTokenException("Authorization token is required")

    # Decode and validate token
    try:
        payload = decode_token(token)
    except JWTError:
        raise InvalidTokenException("Invalid or expired token")

    # Verify it's an access token
    if not validate_token_type(payload, "access"):
        raise InvalidTokenException("Invalid token type. Use an access token.")

    # Extract user ID
    user_id = payload.get("sub")
    if not user_id:
        raise InvalidTokenException("Invalid token payload")

    # Fetch user from database
    try:
        user = await get_user_by_id(db, user_id)
    except Exception:
        raise InvalidTokenException("User not found")

    if not user.is_active:
        raise InvalidTokenException("Account is inactive")

    return user


async def get_optional_user(
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer_scheme),
    db: AsyncSession = Depends(get_db),
) -> User | None:
    """
    FastAPI dependency to optionally get the current user.

    Unlike get_current_user, this dependency does not raise an error
    if no token is provided. Useful for endpoints that work differently
    for authenticated vs anonymous users.

    Usage:
        @app.get("/items")
        async def list_items(
            current_user: User | None = Depends(get_optional_user)
        ):
            if current_user:
                return {"user": current_user.username}
            return {"user": "anonymous"}

    Args:
        credentials: Bearer token (optional).
        db: Database session.

    Returns:
        User | None: The authenticated user, or None if no token provided.
    """
    if not credentials:
        return None

    try:
        return await get_current_user(credentials=credentials, db=db)
    except Exception:
        return None

