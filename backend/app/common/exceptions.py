"""
Custom Exception Module.

Defines domain-specific exceptions for the application and
registers global exception handlers with FastAPI.

Error Codes:
    - DUPLICATE_USERNAME: Username already exists
    - DUPLICATE_EMAIL: Email already exists
    - INVALID_CREDENTIALS: Wrong username/email or password
    - INACTIVE_ACCOUNT: User account is disabled
    - INVALID_TOKEN: JWT is expired or invalid
    - INVALID_TOKEN_TYPE: Wrong token type used
    - USER_NOT_FOUND: User does not exist
"""

from typing import Any, Dict, Optional

from fastapi import FastAPI, Request
from jose import ExpiredSignatureError, JWTError

from app.common.response import APIResponse


class AppException(Exception):
    """
    Base exception for all application-specific errors.

    Attributes:
        message: Human-readable error description.
        error_code: Machine-readable error code.
        status_code: HTTP status code.
        details: Additional error context.
    """

    def __init__(
        self,
        message: str = "Application error",
        error_code: str = "APP_ERROR",
        status_code: int = 500,
        details: Optional[Dict[str, Any]] = None,
    ):
        self.message = message
        self.error_code = error_code
        self.status_code = status_code
        self.details = details or {}
        super().__init__(self.message)


# --- Domain-specific exceptions ---


class DuplicateUsernameException(AppException):
    def __init__(self, username: str):
        super().__init__(
            message=f"Username '{username}' is already taken",
            error_code="DUPLICATE_USERNAME",
            status_code=409,
            details={"username": username},
        )


class DuplicateEmailException(AppException):
    def __init__(self, email: str):
        super().__init__(
            message=f"Email '{email}' is already registered",
            error_code="DUPLICATE_EMAIL",
            status_code=409,
            details={"email": email},
        )


class InvalidCredentialsException(AppException):
    def __init__(self):
        super().__init__(
            message="Invalid username/email or password",
            error_code="INVALID_CREDENTIALS",
            status_code=401,
        )


class InactiveAccountException(AppException):
    def __init__(self):
        super().__init__(
            message="Account is inactive. Please contact support.",
            error_code="INACTIVE_ACCOUNT",
            status_code=403,
        )


class InvalidTokenException(AppException):
    def __init__(self, message: str = "Invalid or expired token"):
        super().__init__(
            message=message,
            error_code="INVALID_TOKEN",
            status_code=401,
        )


class InvalidTokenTypeException(AppException):
    def __init__(self, expected: str, received: str):
        super().__init__(
            message=f"Invalid token type. Expected '{expected}', got '{received}'",
            error_code="INVALID_TOKEN_TYPE",
            status_code=401,
            details={"expected": expected, "received": received},
        )


class UserNotFoundException(AppException):
    def __init__(self):
        super().__init__(
            message="User not found",
            error_code="USER_NOT_FOUND",
            status_code=404,
        )


# --- Global exception handlers ---


def register_exception_handlers(app: FastAPI) -> None:
    """
    Register global exception handlers for the FastAPI application.

    This function should be called during app initialization to ensure
    all exceptions are properly caught and formatted.

    Args:
        app: FastAPI application instance.
    """

    @app.exception_handler(AppException)
    async def app_exception_handler(request: Request, exc: AppException):
        """Handle all custom application exceptions."""
        return APIResponse.error(
            message=exc.message,
            error_code=exc.error_code,
            status_code=exc.status_code,
            details=exc.details,
        )

    @app.exception_handler(ExpiredSignatureError)
    async def expired_signature_handler(request: Request, exc: ExpiredSignatureError):
        """Handle expired JWT tokens."""
        return APIResponse.error(
            message="Token has expired",
            error_code="TOKEN_EXPIRED",
            status_code=401,
        )

    @app.exception_handler(JWTError)
    async def jwt_error_handler(request: Request, exc: JWTError):
        """Handle general JWT errors."""
        return APIResponse.error(
            message="Invalid token",
            error_code="INVALID_TOKEN",
            status_code=401,
        )

    @app.exception_handler(ValueError)
    async def value_error_handler(request: Request, exc: ValueError):
        """Handle validation value errors."""
        return APIResponse.error(
            message=str(exc),
            error_code="VALIDATION_ERROR",
            status_code=422,
        )

    @app.exception_handler(Exception)
    async def general_exception_handler(request: Request, exc: Exception):
        """Handle all unhandled exceptions (safety net)."""
        # In production, log the full exception here
        return APIResponse.internal_error(
            message="An unexpected error occurred",
        )

