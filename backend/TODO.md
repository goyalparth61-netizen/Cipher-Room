# Backend Implementation Plan - Cipher Room

## Phase 1: Project Scaffold & Configuration

- [x] Create `backend/` directory structure
- [x] Create `requirements.txt`
- [x] Create `.env.example` and `.env`
- [x] Create `app/__init__.py`
- [x] Create `app/core/__init__.py`
- [x] Create `app/core/config.py` — pydantic-settings with all env vars
- [x] Create `app/core/database.py` — SQLAlchemy 2.0 async engine + session
- [x] Create `app/core/security.py` — bcrypt hashing, JWT creation/verification

## Phase 2: Common/Shared Layer

- [x] Create `app/common/__init__.py`
- [x] Create `app/common/response.py` — Standardized API response format
- [x] Create `app/common/exceptions.py` — Custom exceptions + FastAPI exception handlers

## Phase 3: Auth Module — Models

- [x] Create `app/auth/__init__.py`
- [x] Create `app/auth/models.py` — User model + RefreshToken model

## Phase 4: Auth Module — Schemas & Utils

- [x] Create `app/auth/schemas.py` — Pydantic v2 request/response schemas
- [x] Create `app/auth/utils.py` — Username, email, password validators

## Phase 5: Auth Module — Service & Dependencies

- [x] Create `app/auth/service.py` — Business logic (create user, authenticate, refresh)
- [x] Create `app/auth/dependencies.py` — get_current_user FastAPI dependency

## Phase 6: Auth Module — Routes

- [x] Create `app/auth/routes.py` — /auth/signup, /auth/login, /auth/refresh, /auth/logout, /auth/me

## Phase 7: Events Module (Scaffold)

- [x] Create `app/events/__init__.py`
- [x] Create `app/events/models.py` — Event + EventPlayer models
- [x] Create `app/events/schemas.py` — Event Pydantic schemas
- [x] Create `app/events/routes.py` — Event endpoints scaffold

## Phase 8: Main Application Entry Point

- [x] Create `app/main.py` — FastAPI app with CORS, routers, exception handlers, lifespan

##
