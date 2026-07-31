"""
Auth Models Module.

Defines SQLAlchemy ORM models for authentication:
- User: Core user account with profile data
- RefreshToken: JWT refresh token storage for rotation
"""

import uuid
from datetime import datetime, timezone

from sqlalchemy import (
    Boolean,
    DateTime,
    ForeignKey,
    Integer,
    String,
    Text,
    func,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base


class User(Base):
    """User account model with authentication and profile data."""

    __tablename__ = "users"

    id: Mapped[str] = mapped_column(
        Text,
        primary_key=True,
        default=lambda: str(uuid.uuid4()),
        comment="Primary key - UUID v4 string",
    )
    username: Mapped[str] = mapped_column(
        String(20),
        unique=True,
        index=True,
        nullable=False,
        comment="Unique username (3-20 chars, letters/numbers/underscores)",
    )
    email: Mapped[str] = mapped_column(
        String(255),
        unique=True,
        index=True,
        nullable=False,
        comment="Unique email address",
    )
    password_hash: Mapped[str] = mapped_column(
        String(255),
        nullable=False,
        comment="Bcrypt hash of the user's password",
    )
    xp: Mapped[int] = mapped_column(
        Integer,
        default=0,
        nullable=False,
        comment="Experience points earned",
    )
    coins: Mapped[int] = mapped_column(
        Integer,
        default=0,
        nullable=False,
        comment="Virtual currency balance",
    )
    is_active: Mapped[bool] = mapped_column(
        Boolean,
        default=True,
        nullable=False,
        comment="Whether the account is active",
    )
    last_login: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True),
        nullable=True,
        comment="Timestamp of last successful login",
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False,
        comment="Account creation timestamp",
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now(),
        nullable=False,
        comment="Last update timestamp",
    )
    # Profile settings stored as simple columns
    notification_mission_updates: Mapped[bool] = mapped_column(
        Boolean, default=True, nullable=False
    )
    notification_achievement_alerts: Mapped[bool] = mapped_column(
        Boolean, default=True, nullable=False
    )
    notification_leaderboard_updates: Mapped[bool] = mapped_column(
        Boolean, default=True, nullable=False
    )
    notification_security_alerts: Mapped[bool] = mapped_column(
        Boolean, default=True, nullable=False
    )
    privacy_profile_visibility: Mapped[bool] = mapped_column(
        Boolean, default=True, nullable=False, comment="True = public, False = private"
    )
    privacy_online_status: Mapped[bool] = mapped_column(
        Boolean, default=True, nullable=False
    )
    privacy_activity_sharing: Mapped[bool] = mapped_column(
        Boolean, default=True, nullable=False
  )

    # Relationships
    refresh_tokens: Mapped[list["RefreshToken"]] = relationship(
        "RefreshToken",
        back_populates="user",
        cascade="all, delete-orphan",
        lazy="selectin",
    )

    def __repr__(self) -> str:
        return f"<User(id='{self.id}', username='{self.username}')>"

    def to_dict(self) -> dict:
        """Serialize user to dictionary."""
        return {
            "id": self.id,
            "username": self.username,
            "email": self.email,
            "xp": self.xp,
            "coins": self.coins,
            "is_active": self.is_active,
            "last_login": self.last_login.isoformat() if self.last_login else None,
            "created_at": self.created_at.isoformat() if self.created_at else None,
            "updated_at": self.updated_at.isoformat() if self.updated_at else None,
        }


class RefreshToken(Base):
    """Stored refresh token for JWT rotation and revocation."""

    __tablename__ = "refresh_tokens"

    id: Mapped[str] = mapped_column(
        Text,
        primary_key=True,
        default=lambda: str(uuid.uuid4()),
        comment="Primary key - UUID v4 string",
    )
    user_id: Mapped[str] = mapped_column(
        Text,
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
        comment="Foreign key to users table",
    )
    token_hash: Mapped[str] = mapped_column(
        String(255),
        nullable=False,
        comment="SHA-256 hash of the refresh token JWT",
    )
    expires_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        comment="Token expiration timestamp",
    )
    is_revoked: Mapped[bool] = mapped_column(
        Boolean,
        default=False,
        nullable=False,
        comment="Whether the token has been revoked",
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False,
        comment="Token creation timestamp",
    )

    # Relationships
    user: Mapped["User"] = relationship(
        "User",
        back_populates="refresh_tokens",
    )

    def __repr__(self) -> str:
        return f"<RefreshToken(id='{self.id}', user_id='{self.user_id}')>"

