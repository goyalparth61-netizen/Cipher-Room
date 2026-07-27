"""
Security Module.

Provides password hashing and JWT token management using:
- passlib bcrypt for secure password hashing
- python-jose for JWT creation and verification
- Configurable token expiry times
"""

from datetime import datetime, timedelta, timezone
from typing import Any, Dict, Optional

from jose import JWTError, jwt
from passlib.context import CryptContext

from app.core.config import settings

# Password hashing context using bcrypt
pwd_context = CryptContext(
    schemes=["bcrypt"],
    deprecated="auto",
    bcrypt__rounds=12,  # Cost factor for bcrypt hashing
)


def hash_password(password: str) -> str:
    """
    Hash a plain-text password using bcrypt.

    Args:
        password: Plain-text password to hash.

    Returns:
        str: Bcrypt hash of the password.

    Raises:
        ValueError: If password is empty.
    """
    if not password:
        raise ValueError("Password cannot be empty")
    return pwd_context.hash(password)


def verify_password(plain_password: str, hashed_password: str) -> bool:
    """
    Verify a plain-text password against a bcrypt hash.

    Args:
        plain_password: Plain-text password to verify.
        hashed_password: Bcrypt hash to compare against.

    Returns:
        bool: True if password matches hash, False otherwise.
    """
    return pwd_context.verify(plain_password, hashed_password)


def create_access_token(
    data: Dict[str, Any],
    expires_delta: Optional[timedelta] = None,
) -> str:
    """
    Create a JWT access token.

    The token includes:
    - subject (sub): User identifier
    - type: "access"
    - issued at (iat)
    - expiration (exp)

    Args:
        data: Dictionary containing claims to encode in the token.
              Must include a "sub" key with the user identifier.
        expires_delta: Custom expiration time. Defaults to
                      ACCESS_TOKEN_EXPIRE_MINUTES from settings.

    Returns:
        str: Encoded JWT access token.

    Example:
        token = create_access_token({"sub": str(user.id)})
    """
    to_encode = data.copy()
    now = datetime.now(timezone.utc)

    if expires_delta:
        expire = now + expires_delta
    else:
        expire = now + timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)

    to_encode.update(
        {
            "exp": expire,
            "iat": now,
            "type": "access",
        }
    )

    return jwt.encode(to_encode, settings.SECRET_KEY, algorithm=settings.ALGORITHM)


def create_refresh_token(
    data: Dict[str, Any],
    expires_delta: Optional[timedelta] = None,
) -> str:
    """
    Create a JWT refresh token for obtaining new access tokens.

    Refresh tokens have a longer lifespan than access tokens
    and include a "type": "refresh" claim for identification.

    Args:
        data: Dictionary containing claims. Must include a "sub" key
              with the user identifier.
        expires_delta: Custom expiration time. Defaults to
                      REFRESH_TOKEN_EXPIRE_DAYS from settings.

    Returns:
        str: Encoded JWT refresh token.
    """
    to_encode = data.copy()
    now = datetime.now(timezone.utc)

    if expires_delta:
        expire = now + expires_delta
    else:
        expire = now + timedelta(days=settings.REFRESH_TOKEN_EXPIRE_DAYS)

    to_encode.update(
        {
            "exp": expire,
            "iat": now,
            "type": "refresh",
        }
    )

    return jwt.encode(to_encode, settings.SECRET_KEY, algorithm=settings.ALGORITHM)


def decode_token(token: str) -> Dict[str, Any]:
    """
    Decode and verify a JWT token.

    Validates the token's signature and expiration.
    Does NOT validate token type (access vs refresh) — that's
    the caller's responsibility.

    Args:
        token: JWT token string to decode.

    Returns:
        Dict[str, Any]: Decoded token payload.

    Raises:
        jwt.ExpiredSignatureError: If the token has expired.
        jwt.JWTError: If the token is invalid or tampered with.
    """
    try:
        payload = jwt.decode(
            token,
            settings.SECRET_KEY,
            algorithms=[settings.ALGORITHM],
        )
        return payload
    except JWTError:
        raise


def validate_token_type(payload: Dict[str, Any], expected_type: str) -> bool:
    """
    Validate that a decoded token has the expected type claim.

    Args:
        payload: Decoded JWT payload dictionary.
        expected_type: Expected token type ("access" or "refresh").

    Returns:
        bool: True if token type matches expected type.
    """
    return payload.get("type") == expected_type

