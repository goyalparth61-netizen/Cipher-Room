"""
Standardized API Response Module.

Provides a consistent response format across all API endpoints,
ensuring clients always receive predictable response structures.

Response Format:
    Success:
    {
        "success": true,
        "data": { ... },
        "message": "Operation completed successfully",
        "error": null
    }

    Error:
    {
        "success": false,
        "data": null,
        "message": "Error description",
        "error": {
            "code": "ERROR_CODE",
            "details": { ... }
        }
    }
"""

from typing import Any, Dict, Generic, Optional, TypeVar
from datetime import datetime, timezone

from fastapi import status
from fastapi.responses import JSONResponse

DataT = TypeVar("DataT")


class APIResponse:
    """
    Factory class for creating standardized API responses.

    Usage:
        # Success response
        return APIResponse.success(data=user, message="User found")

        # Error response
        return APIResponse.error(
            message="User not found",
            error_code="NOT_FOUND",
            status_code=404
        )
    """

    @staticmethod
    def success(
        data: Any = None,
        message: str = "Success",
        status_code: int = status.HTTP_200_OK,
        meta: Optional[Dict[str, Any]] = None,
    ) -> JSONResponse:
        """
        Create a standardized success response.

        Args:
            data: Response payload data.
            message: Human-readable success message.
            status_code: HTTP status code (default: 200).
            meta: Optional metadata dictionary (pagination, etc.).

        Returns:
            JSONResponse with standardized format.
        """
        body: Dict[str, Any] = {
            "success": True,
            "data": data,
            "message": message,
            "error": None,
            "timestamp": datetime.now(timezone.utc).isoformat(),
        }

        if meta:
            body["meta"] = meta

        return JSONResponse(content=body, status_code=status_code)

    @staticmethod
    def created(
        data: Any = None,
        message: str = "Resource created successfully",
        meta: Optional[Dict[str, Any]] = None,
    ) -> JSONResponse:
        """
        Create a 201 Created response.

        Args:
            data: Created resource data.
            message: Human-readable success message.
            meta: Optional metadata.

        Returns:
            JSONResponse with status 201.
        """
        return APIResponse.success(
            data=data,
            message=message,
            status_code=status.HTTP_201_CREATED,
            meta=meta,
        )

    @staticmethod
    def error(
        message: str = "An error occurred",
        error_code: str = "INTERNAL_ERROR",
        status_code: int = status.HTTP_400_BAD_REQUEST,
        details: Optional[Dict[str, Any]] = None,
        data: Any = None,
    ) -> JSONResponse:
        """
        Create a standardized error response.

        Args:
            message: Human-readable error description.
            error_code: Machine-readable error code (e.g., "DUPLICATE_USERNAME").
            status_code: HTTP status code.
            details: Additional error context/validation errors.
            data: Optional data to include (usually None for errors).

        Returns:
            JSONResponse with standardized error format.
        """
        body: Dict[str, Any] = {
            "success": False,
            "data": data,
            "message": message,
            "error": {
                "code": error_code,
                "details": details or {},
            },
            "timestamp": datetime.now(timezone.utc).isoformat(),
        }

        return JSONResponse(content=body, status_code=status_code)

    # --- Convenience error factories ---

    @staticmethod
    def bad_request(
        message: str = "Bad request",
        error_code: str = "BAD_REQUEST",
        details: Optional[Dict[str, Any]] = None,
    ) -> JSONResponse:
        return APIResponse.error(
            message=message,
            error_code=error_code,
            status_code=status.HTTP_400_BAD_REQUEST,
            details=details,
        )

    @staticmethod
    def unauthorized(
        message: str = "Not authenticated",
        error_code: str = "UNAUTHORIZED",
    ) -> JSONResponse:
        return APIResponse.error(
            message=message,
            error_code=error_code,
            status_code=status.HTTP_401_UNAUTHORIZED,
        )

    @staticmethod
    def forbidden(
        message: str = "Not authorized",
        error_code: str = "FORBIDDEN",
    ) -> JSONResponse:
        return APIResponse.error(
            message=message,
            error_code=error_code,
            status_code=status.HTTP_403_FORBIDDEN,
        )

    @staticmethod
    def not_found(
        message: str = "Resource not found",
        error_code: str = "NOT_FOUND",
    ) -> JSONResponse:
        return APIResponse.error(
            message=message,
            error_code=error_code,
            status_code=status.HTTP_404_NOT_FOUND,
        )

    @staticmethod
    def conflict(
        message: str = "Resource conflict",
        error_code: str = "CONFLICT",
        details: Optional[Dict[str, Any]] = None,
    ) -> JSONResponse:
        return APIResponse.error(
            message=message,
            error_code=error_code,
            status_code=status.HTTP_409_CONFLICT,
            details=details,
        )

    @staticmethod
    def unprocessable(
        message: str = "Validation failed",
        error_code: str = "VALIDATION_ERROR",
        details: Optional[Dict[str, Any]] = None,
    ) -> JSONResponse:
        return APIResponse.error(
            message=message,
            error_code=error_code,
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            details=details,
        )

    @staticmethod
    def too_many_requests(
        message: str = "Too many requests",
        error_code: str = "RATE_LIMITED",
    ) -> JSONResponse:
        return APIResponse.error(
            message=message,
            error_code=error_code,
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
        )

    @staticmethod
    def internal_error(
        message: str = "Internal server error",
        error_code: str = "INTERNAL_ERROR",
    ) -> JSONResponse:
        return APIResponse.error(
            message=message,
            error_code=error_code,
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        )

