"""
Events Schemas Module.

Pydantic v2 models for event management API requests and responses.
Currently scaffolded for future implementation.
"""

from datetime import datetime
from typing import Optional

from pydantic import BaseModel, Field


# --- Request Schemas ---


class EventCreateRequest(BaseModel):
    """Request schema for creating a new event."""

    title: str = Field(
        ...,
        min_length=1,
        max_length=255,
        description="Event title",
        examples=["Cipher Gauntlet"],
    )
    description: Optional[str] = Field(
        None,
        description="Detailed event description",
        examples=["A series of cryptographic puzzles to test your skills"],
    )
    event_type: str = Field(
        ...,
        description="Type of event (puzzle, race, challenge)",
        examples=["puzzle"],
    )
    starts_at: Optional[datetime] = Field(
        None,
        description="Event start timestamp",
    )
    ends_at: Optional[datetime] = Field(
        None,
        description="Event end timestamp",
    )


class EventUpdateRequest(BaseModel):
    """Request schema for updating an existing event."""

    title: Optional[str] = Field(
        None,
        min_length=1,
        max_length=255,
        description="Event title",
    )
    description: Optional[str] = Field(
        None,
        description="Detailed event description",
    )
    status: Optional[str] = Field(
        None,
        description="Event status: draft, active, completed, cancelled",
    )
    starts_at: Optional[datetime] = Field(
        None,
        description="Event start timestamp",
    )
    ends_at: Optional[datetime] = Field(
        None,
        description="Event end timestamp",
    )


# --- Response Schemas ---


class EventResponse(BaseModel):
    """Event data returned in API responses."""

    id: str = Field(..., description="UUID of the event")
    title: str = Field(..., description="Event title")
    description: Optional[str] = Field(None, description="Event description")
    event_type: str = Field(..., description="Type of event")
    status: str = Field(..., description="Current event status")
    starts_at: Optional[datetime] = Field(None, description="Start timestamp")
    ends_at: Optional[datetime] = Field(None, description="End timestamp")
    created_by: Optional[str] = Field(None, description="Creator user ID")
    created_at: datetime = Field(..., description="Creation timestamp")
    updated_at: datetime = Field(..., description="Last update timestamp")

    model_config = {"from_attributes": True}


class EventListResponse(BaseModel):
    """List of events returned in API responses."""

    events: list[EventResponse] = Field(..., description="List of events")
    total: int = Field(..., description="Total number of events")


class EventPlayerResponse(BaseModel):
    """Player participation data returned in API responses."""

    id: str = Field(..., description="UUID of the participation record")
    event_id: str = Field(..., description="Event UUID")
    player_id: str = Field(..., description="Player UUID")
    score: int = Field(..., description="Player's score")
    status: str = Field(..., description="Participation status")
    joined_at: datetime = Field(..., description="Join timestamp")
    completed_at: Optional[datetime] = Field(
        None, description="Completion timestamp"
    )

