from fastapi import FastAPI, Header, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import Optional

app = FastAPI(
    title="Cipher Room API",
    description="AI-powered cybersecurity mission engine for Cipher Room",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class LoginRequest(BaseModel):
    email: str = Field(..., min_length=3)
    password: str = Field(..., min_length=6)


class RegisterRequest(BaseModel):
    email: str = Field(..., min_length=3)
    password: str = Field(..., min_length=6)
    username: str = Field(..., min_length=2)


class MissionSubmitRequest(BaseModel):
    answer: str = Field(..., min_length=1)


class ChatRequest(BaseModel):
    message: str = Field(..., min_length=1)


def build_hint(mission_id: str, mission_type: str) -> str:
    if mission_type == "Password Cracking":
        return "Inspect the password hint in the evidence log and test common behavioral patterns."
    if mission_type == "Log Analysis":
        return "Focus on the timestamp and the authentication failure count to reconstruct the sequence."
    if mission_type == "Cryptography":
        return "The key is hidden in the mission narrative; look for a repeated symbol sequence."
    return "Follow the evidence trail and connect the clues before you guess."


def build_ai_reply(message: str) -> str:
    lowered = message.lower()
    if "hint" in lowered:
        return "ARES AI recommends tracing the evidence chain and validating the most suspicious artifact first."
    if "concept" in lowered or "explain" in lowered:
        return "A phishing lure is designed to trigger urgency and impersonation; always verify the sender, URL, and request context."
    if "mission" in lowered:
        return "Your active investigation centers on a credential compromise. Cross-reference the timeline with the recovered artifacts."
    return "I am mapping the incident signals now. Ask for a hint, a concept explanation, or a mission recap."


@app.get("/health")
def health() -> dict:
    return {"status": "ok", "service": "cipher-room-api"}


@app.post("/auth/login")
def login(payload: LoginRequest) -> dict:
    if not payload.email or not payload.password:
        raise HTTPException(status_code=401, detail="Invalid credentials")
    return {
        "access_token": "demo-access-token",
        "refresh_token": "demo-refresh-token",
        "user": {
            "id": "user-001",
            "email": payload.email,
            "username": payload.email.split("@", 1)[0],
            "role": "user",
            "xp": 1420,
            "level": 8,
        },
    }


@app.post("/auth/register")
def register(payload: RegisterRequest) -> dict:
    return {
        "access_token": "demo-access-token",
        "refresh_token": "demo-refresh-token",
        "user": {
            "id": "user-002",
            "email": payload.email,
            "username": payload.username,
            "role": "user",
            "xp": 250,
            "level": 2,
        },
    }


@app.get("/dashboard")
def dashboard(authorization: Optional[str] = Header(default=None)) -> dict:
    if not authorization:
        raise HTTPException(status_code=401, detail="Missing authorization header")
    return {
        "player": {
            "name": "Nova",
            "level": 8,
            "xp": 1420,
            "next_level_xp": 1800,
            "streak": 5,
        },
        "missions": [
            {
                "id": "mission-001",
                "title": "Phoenix Breach",
                "type": "Password Cracking",
                "difficulty": "Hard",
                "status": "active",
                "completion": 62,
                "summary": "Recover the compromised credentials before the shell script executes.",
            },
            {
                "id": "mission-002",
                "title": "Ghost Relay",
                "type": "Log Analysis",
                "difficulty": "Medium",
                "status": "queued",
                "completion": 18,
                "summary": "Trace the suspicious relay traffic across the transit logs.",
            },
        ],
        "achievements": [
            {"name": "First Contact", "icon": "🛰️"},
            {"name": "Signal Decoder", "icon": "🔐"},
        ],
    }


@app.get("/missions/active")
def active_mission() -> dict:
    return {
        "id": "mission-001",
        "title": "Phoenix Breach",
        "type": "Password Cracking",
        "difficulty": "Hard",
        "story": "A rogue beacon has begun exfiltrating internal tokens. You are the last analyst on the grid.",
        "evidence": [
            "Memory dump recovered from the phishing host.",
            "SSH log reveals a repeated login loop from an external IP.",
            "The password hint references a company mascot and a moon phase.",
        ],
        "puzzles": [
            {"id": "p1", "kind": "Cipher", "prompt": "The vault pin is hidden in the phrase 'SILVER MOON'."},
            {"id": "p2", "kind": "MCQ", "prompt": "Which signal indicates a credential stuffing attempt?", "options": ["A burst of failed sign-ins", "A single successful login", "An empty log file"]},
        ],
    }


@app.get("/missions/{mission_id}/hint")
def mission_hint(mission_id: str) -> dict:
    mission_type = "Password Cracking"
    return {"mission_id": mission_id, "hint": build_hint(mission_id, mission_type)}


@app.post("/missions/{mission_id}/submit")
def mission_submit(mission_id: str, payload: MissionSubmitRequest) -> dict:
    success = payload.answer.lower().strip() in {"silver moon", "silvermoon", "phoenix"}
    return {
        "mission_id": mission_id,
        "correct": success,
        "message": "Critical signal verified." if success else "The evidence chain is incomplete.",
        "xp_awarded": 180 if success else 0,
    }


@app.get("/leaderboard")
def leaderboard() -> dict:
    return {
        "entries": [
            {"rank": 1, "name": "Ari", "xp": 3140, "country": "US"},
            {"rank": 2, "name": "Nova", "xp": 1420, "country": "CA"},
            {"rank": 3, "name": "Kira", "xp": 1290, "country": "GB"},
        ]
    }


@app.get("/achievements")
def achievements() -> dict:
    return {
        "items": [
            {"name": "First Contact", "description": "Complete your first mission", "earned": True},
            {"name": "Signal Decoder", "description": "Solve a cipher challenge", "earned": True},
            {"name": "Ghost Hunter", "description": "Investigate a stealthy breach", "earned": False},
        ]
    }


@app.get("/profile")
def profile(authorization: Optional[str] = Header(default=None)) -> dict:
    if not authorization:
        raise HTTPException(status_code=401, detail="Missing authorization header")
    return {
        "username": "Nova",
        "email": "nova@cipherroom.dev",
        "bio": "Threat hunter and puzzle specialist.",
        "xp": 1420,
        "level": 8,
        "join_date": "2026-01-14",
    }


@app.post("/ai/chat")
def ai_chat(payload: ChatRequest) -> dict:
    return {"reply": build_ai_reply(payload.message), "confidence": 0.94}
