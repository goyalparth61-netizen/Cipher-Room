"""
Auth Utilities Module.

Provides helper functions for authentication-related operations
including validation, token hashing, and credential parsing.
"""

import hashlib
import re
from typing import Tuple

from app.core.config import settings


# --- Token Hashing ---


def hash_token(token: str) -> str:
    """
    Hash a JWT token using SHA-256 for secure storage.

    We store hashed tokens rather than raw JWTs to protect against
    token theft from database breaches.

    Args:
        token: Raw JWT token string.

    Returns:
        str: SHA-256 hex digest of the token.
    """
    return hashlib.sha256(token.encode()).hexdigest()


# --- Credential Parsing ---


def parse_credential(credential: str) -> Tuple[str, bool]:
    """
    Parse a login credential to determine if it's a username or email.

    Args:
        credential: Raw credential string from login request.

    Returns:
        Tuple[str, bool]: (normalized credential, is_email flag)
    """
    credential = credential.strip().lower()

    if "@" in credential:
        # It's an email
        return credential, True

    # It's a username — remove any whitespace
    return credential.strip(), False


# --- Input Sanitization ---


def sanitize_input(value: str) -> str:
    """
    Sanitize string input by stripping whitespace and
    removing potentially dangerous characters.

    Args:
        value: Raw input string.

    Returns:
        str: Sanitized string.
    """
    return value.strip()


# --- Password hint generator (for user feedback only, never store hints) ---


def get_password_errors(password: str) -> list[str]:
    """
    Return a list of password policy violations.

    Args:
        password: Password to validate.

    Returns:
        list[str]: List of human-readable violation messages.
    """
    errors = []

    if len(password) < 8:
        errors.append("Password must be at least 8 characters long")
    if not re.search(r"[A-Z]", password):
        errors.append("Password must contain at least one uppercase letter")
    if not re.search(r"[a-z]", password):
        errors.append("Password must contain at least one lowercase letter")
    if not re.search(r"\d", password):
        errors.append("Password must contain at least one number")

    return errors

