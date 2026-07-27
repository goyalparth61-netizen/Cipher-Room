"""
Events Models Module.

Defines SQLAlchemy ORM models for event management:
- Event: Game events/competitions
- EventPlayer: Player participation and scoring in events
"""

import uuid
from datetime import datetime

from sqlalchemy import (
    DateTime,
    ForeignKey,
    Integer,
    String,
    Text,
    func,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base


class Event(Base):
    """Game event or competition within Cipher Room."""

    __tablename__ = "events"

    id: Mapped[str] = mapped_column(
        Text,
        primary_key=True,
        default=lambda: str(uuid.uuid4()),
        comment="Primary key - UUID v4 string",
    )
    title: Mapped[str] = mapped_column(
        String(255),
        nullable=False,
        comment="Event title",
    )
    description: Mapped[str] = mapped_column(
        Text,
        nullable=True,
        comment="Detailed event description",
    )
    event_type: Mapped[str] = mapped_column(
        String(50),
        nullable=False,
        index=True,
        comment="Event type (e.g., 'puzzle', 'race', 'challenge')",
    )
    status: Mapped[str] = mapped_column(
        String(20),
        nullable=False,
        default="draft",
        index=True,
        comment="Event status: draft, active, completed, cancelled",
    )
    starts_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True),
        nullable=True,
        comment="Event start timestamp",
    )
    ends_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True),
        nullable=True,
        comment="Event end timestamp",
    )
    created_by: Mapped[str] = mapped_column(
        Text,
        ForeignKey("users.id", ondelete="SET NULL"),
        nullable=True,
        comment="Foreign key to the user who created this event",
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False,
        comment="Event creation timestamp",
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now(),
        nullable=False,
        comment="Last update timestamp",
    )

    # Relationships
    players: Mapped[list["EventPlayer"]] = relationship(
        "EventPlayer",
        back_populates="event",
        cascade="all, delete-orphan",
        lazy="selectin",
    )

    def __repr__(self) -> str:
        return f"<Event(id='{self.id}', title='{self.title}', status='{self.status}')>"


class EventPlayer(Base):
    """Tracks player participation and performance in events."""

    __tablename__ = "event_players"

    id: Mapped[str] = mapped_column(
        Text,
        primary_key=True,
        default=lambda: str(uuid.uuid4()),
        comment="Primary key - UUID v4 string",
    )
    event_id: Mapped[str] = mapped_column(
        Text,
        ForeignKey("events.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
        comment="Foreign key to the event",
    )
    player_id: Mapped[str] = mapped_column(
        Text,
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
        comment="Foreign key to the participating user",
    )
    score: Mapped[int] = mapped_column(
        Integer,
        default=0,
        nullable=False,
        comment="Player's score in this event",
    )
    status: Mapped[str] = mapped_column(
        String(20),
        nullable=False,
        default="registered",
        comment="Participation status: registered, active, completed, disqualified",
    )
    joined_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False,
        comment="When the player joined the event",
    )
    completed_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True),
        nullable=True,
        comment="When the player completed the event",
    )

    # Relationships
    event: Mapped["Event"] = relationship(
        "Event",
        back_populates="players",
    )
    player: Mapped["User"] = relationship(
        "User",
        lazy="selectin",
    )

    def __repr__(self) -> str:
        return (
            f"<EventPlayer(event_id='{self.event_id}', "
            f"player_id='{self.player_id}', score={self.score})>"
        )

