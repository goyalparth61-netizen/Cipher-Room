"""
Auth Service Module.

Contains business logic for authentication operations:
- User registration with duplicate checking
- User authentication with credential verification
- Token refresh with rotation
- Token revocation (logout)
"""

from datetime import datetime, timedelta, timezone

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.auth.models import User, RefreshToken
from app.auth.utils import hash_token, parse_credential
from app.common.exceptions import (
    DuplicateEmailException,
    DuplicateUsernameException,
    InactiveAccountException,
    InvalidCredentialsException,
    InvalidTokenException,
    InvalidTokenTypeException,
    UserNotFoundException,
)
from app.core.config import settings
from app.core.security import (
    create_access_token,
    create_refresh_token,
    decode_token,
    hash_password,
    verify_password,
    validate_token_type,
)


async def create_user(
    db: AsyncSession,
    username: str,
    email: str,
    password: str,
) -> User:
    """
    Register a new user account.

    Performs duplicate checks on username and email before creating
    the account. Passwords are hashed before storage.

    Args:
        db: Database session.
        username: Unique username (3-20 chars).
        email: Unique email address.
        password: Plain-text password (will be hashed).

    Returns:
        User: Created user instance.

    Raises:
        DuplicateUsernameException: If username exists.
        DuplicateEmailException: If email exists.
    """
    # Check for existing username
    existing_username = await db.execute(
        select(User).where(User.username == username)
    )
    if existing_username.scalar_one_or_none():
        raise DuplicateUsernameException(username)

    # Check for existing email
    existing_email = await db.execute(
        select(User).where(User.email == email)
    )
    if existing_email.scalar_one_or_none():
        raise DuplicateEmailException(email)

    # Create new user
    user = User(
        username=username,
        email=email,
        password_hash=hash_password(password),
        xp=0,
        coins=0,
        is_active=True,
    )

    db.add(user)
    await db.flush()
    await db.refresh(user)

    return user


async def authenticate_user(
    db: AsyncSession,
    credential: str,
    password: str,
) -> User:
    """
    Authenticate a user by username/email and password.

    Args:
        db: Database session.
        credential: Username or email.
        password: Plain-text password.

    Returns:
        User: Authenticated user instance.

    Raises:
        InvalidCredentialsException: If credentials are wrong.
        InactiveAccountException: If the account is disabled.
    """
    # Parse credential
    parsed_credential, is_email = parse_credential(credential)

    # Look up user by username or email
    query = (
        select(User).where(User.email == parsed_credential)
        if is_email
        else select(User).where(User.username == parsed_credential)
    )

    result = await db.execute(query)
    user = result.scalar_one_or_none()

    if not user:
        raise InvalidCredentialsException()

    # Verify password
    if not verify_password(password, user.password_hash):
        raise InvalidCredentialsException()

    # Check if account is active
    if not user.is_active:
        raise InactiveAccountException()

    # Update last login timestamp
    user.last_login = datetime.now(timezone.utc)
    await db.flush()

    return user


async def generate_tokens(
    db: AsyncSession,
    user: User,
) -> tuple[str, str, int]:
    """
    Generate access and refresh tokens for a user.

    The refresh token is stored (hashed) in the database to support
    token rotation and revocation.

    Args:
        db: Database session.
        user: User to generate tokens for.

    Returns:
        tuple[str, str, int]: (access_token, refresh_token, expires_in_seconds)
    """
    # Access token
    access_token_expires = timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": user.id},
        expires_delta=access_token_expires,
    )

    # Refresh token
    refresh_token_expires = timedelta(days=settings.REFRESH_TOKEN_EXPIRE_DAYS)
    refresh_token = create_refresh_token(
        data={"sub": user.id},
        expires_delta=refresh_token_expires,
    )

    # Store hashed refresh token in database
    expires_at = datetime.now(timezone.utc) + refresh_token_expires
    stored_token = RefreshToken(
        user_id=user.id,
        token_hash=hash_token(refresh_token),
        expires_at=expires_at,
    )

    db.add(stored_token)
    await db.flush()

    return access_token, refresh_token, settings.ACCESS_TOKEN_EXPIRE_MINUTES * 60


async def refresh_access_token(
    db: AsyncSession,
    refresh_token: str,
) -> tuple[str, str, int]:
    """
    Issue a new access token using a valid refresh token.

    Implements token rotation: the old refresh token is revoked
    and a new one is issued.

    Args:
        db: Database session.
        refresh_token: The refresh token JWT string.

    Returns:
        tuple[str, str, int]: (new_access_token, new_refresh_token, expires_in_seconds)

    Raises:
        InvalidTokenException: If the refresh token is invalid/expired/revoked.
    """
    # Decode and validate the refresh token
    try:
        payload = decode_token(refresh_token)
    except Exception:
        raise InvalidTokenException("Invalid refresh token")

    # Verify it's a refresh token
    if not validate_token_type(payload, "refresh"):
        raise InvalidTokenTypeException("refresh", payload.get("type", "unknown"))

    user_id = payload.get("sub")
    if not user_id:
        raise InvalidTokenException("Invalid refresh token payload")

    # Check if token is stored and not revoked
    token_hash = hash_token(refresh_token)
    result = await db.execute(
        select(RefreshToken).where(
            RefreshToken.token_hash == token_hash,
            RefreshToken.is_revoked == False,  # noqa: E712
        )
    )
    stored_token = result.scalar_one_or_none()

    if not stored_token:
        raise InvalidTokenException("Refresh token has been revoked or does not exist")

    # Check expiration
    if stored_token.expires_at < datetime.now(timezone.utc):
        stored_token.is_revoked = True
        await db.flush()
        raise InvalidTokenException("Refresh token has expired")

    # Revoke the old refresh token (rotation)
    stored_token.is_revoked = True

    # Look up the user
    result = await db.execute(select(User).where(User.id == user_id))
    user = result.scalar_one_or_none()

    if not user:
        raise UserNotFoundException()

    if not user.is_active:
        raise InactiveAccountException()

    # Generate new tokens
    return await generate_tokens(db, user)


async def revoke_user_tokens(db: AsyncSession, user_id: str) -> None:
    """
    Revoke all refresh tokens for a user (full logout).

    This invalidates all existing sessions.

    Args:
        db: Database session.
        user_id: UUID of the user.
    """
    result = await db.execute(
        select(RefreshToken).where(
            RefreshToken.user_id == user_id,
            RefreshToken.is_revoked == False,  # noqa: E712
        )
    )
    tokens = result.scalars().all()

    for token in tokens:
        token.is_revoked = True

    await db.flush()


async def revoke_specific_token(
    db: AsyncSession,
    user_id: str,
    refresh_token: str,
) -> None:
    """
    Revoke a specific refresh token.

    Args:
        db: Database session.
        user_id: UUID of the user.
        refresh_token: The refresh token to revoke.
    """
    token_hash_value = hash_token(refresh_token)
    result = await db.execute(
        select(RefreshToken).where(
            RefreshToken.token_hash == token_hash_value,
            RefreshToken.user_id == user_id,
            RefreshToken.is_revoked == False,  # noqa: E712
        )
    )
    stored_token = result.scalar_one_or_none()

    if stored_token:
        stored_token.is_revoked = True
        await db.flush()


async def get_user_by_id(db: AsyncSession, user_id: str) -> User:
    """
    Retrieve a user by their UUID.

    Args:
        db: Database session.
        user_id: UUID of the user.

    Returns:
        User: The user instance.

    Raises:
        UserNotFoundException: If the user does not exist.
    """
    result = await db.execute(select(User).where(User.id == user_id))
    user = result.scalar_one_or_none()

    if not user:
        raise UserNotFoundException()

    return user


async def get_user_by_username(db: AsyncSession, username: str) -> User | None:
    """
    Retrieve a user by username.

    Args:
        db: Database session.
        username: Username to look up.

    Returns:
        User | None: The user if found, None otherwise.
    """
    result = await db.execute(select(User).where(User.username == username))
    return result.scalar_one_or_none()


async def get_user_by_email(db: AsyncSession, email: str) -> User | None:
    """
    Retrieve a user by email.

    Args:
        db: Database session.
        email: Email to look up.

    Returns:
        User | None: The user if found, None otherwise.
    """
    result = await db.execute(select(User).where(User.email == email))
    return result.scalar_one_or_none()
