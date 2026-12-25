"""
=============================================================================
CAREERPILOT AI: FASTAPI ENTRY POINT (main.py)
=============================================================================
Minimal FastAPI Web Server.
Exposes REST API endpoints for:
  - POST /assessment : Takes student 12th profile, executes the LangGraph
                       agent pipeline, and returns guidance verdict + trace.
  - GET  /report/{session_id} : Returns the generated Markdown career guidance report.
  - GET  /report : Returns recent sessions or a specific session via query parameter.
  - GET  /health : Returns system and agent status.

All core intelligence and state logic is strictly imported from careerpilot_agent_library.py.
=============================================================================
"""

import os
import logging
from uuid import uuid4
import sqlite3
import datetime
import time
import threading
from collections import defaultdict
from typing import Optional, List, Literal
from pydantic import Field
from contextlib import closing, contextmanager
from config import load_settings
import account_mail
import guardian
import student_api
import pathways
import json
import re
import jwt  # type: ignore
from passlib.context import CryptContext  # type: ignore

from fastapi import FastAPI, HTTPException, Query, Request, Response, Depends  # type: ignore
from fastapi.middleware.cors import CORSMiddleware  # type: ignore
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse, PlainTextResponse  # type: ignore
from pydantic import BaseModel, field_validator  # type: ignore

JWT_SECRET = load_settings(api=True).signing_key
if len(JWT_SECRET.encode("utf-8")) < 32:
    raise RuntimeError(
        "CRITICAL SECURITY CONFIGURATION ERROR: 'JWT_SECRET' must contain at least 32 bytes. "
        "Set a high-entropy secret string in backend/.env before running the server."
    )
JWT_ALGORITHM = "HS256"
JWT_EXPIRATION_HOURS = 24
SESSION_IDLE_SECONDS = 3600
JWT_ISSUER = "careerpilot"
JWT_AUDIENCE = "careerpilot-api"
PASSWORDS = CryptContext(schemes=["bcrypt_sha256", "bcrypt"], deprecated=["bcrypt"])


def issue_token(user_id: int) -> str:
    now = datetime.datetime.now(datetime.timezone.utc)
    expiry = now + datetime.timedelta(hours=JWT_EXPIRATION_HOURS)
    session = uuid4().hex
    with closing(sqlite3.connect(DATABASE_PATH())) as conn, conn:
        conn.execute("PRAGMA foreign_keys = ON")
        conn.execute("DELETE FROM auth_sessions WHERE expires_at <= ? OR last_active <= ?",
                     (now.timestamp(), now.timestamp() - SESSION_IDLE_SECONDS))
        conn.execute("INSERT INTO auth_sessions (jti, user_id, last_active, expires_at) VALUES (?, ?, ?, ?)",
                     (session, user_id, now.timestamp(), expiry.timestamp()))
    return jwt.encode({
        "iss": JWT_ISSUER, "aud": JWT_AUDIENCE, "sub": str(user_id),
        "jti": session, "iat": now, "exp": expiry,
    }, JWT_SECRET, algorithm=JWT_ALGORITHM)


# Import all core logic from our single-file agent library
from careerpilot_agent_library import (
    StudentProfileInput,
    run_career_guidance,
    get_stored_report,
    global_db,
    global_llm,
    global_search,
    global_mentor,
    run_career_mentor,
    MentorSessionUnavailable,
    SessionOwnerConflict,
    authenticated_work,
    get_database_path,
    DATABASE_PATH,
)

# Initialize FastAPI application
app = FastAPI(
    title="CareerPilot AI - 12th Career Guidance API",
    description="Agentic AI Backend for 12th Pass-out Career Guidance (LangGraph + Groq Llama-3.3-70B + Tavily + SQLite)",
    version="1.0.0"
)

# Ensure Users table exists for real authentication
def init_auth_db():
    with closing(sqlite3.connect(DATABASE_PATH())) as conn, conn:
        cursor = conn.cursor()
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                email TEXT UNIQUE NOT NULL,
                name TEXT NOT NULL,
                password_hash TEXT NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        """)
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS academic_profiles (
                user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
                board TEXT NOT NULL,
                stream TEXT NOT NULL,
                marks REAL NOT NULL CHECK(marks BETWEEN 0 AND 100)
            )
        """)
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS auth_sessions (
                jti TEXT PRIMARY KEY,
                user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
                last_active REAL NOT NULL,
                expires_at REAL NOT NULL
            )
        """)
        account_mail.init(conn)
        guardian.init(conn)
        student_api.init(conn)
        conn.commit()

init_auth_db()

class AuthSignupInput(BaseModel):
    guardian_code: str | None = Field(default=None, pattern=r"^[A-Za-z0-9_-]{43}$")
    adult_account: bool = Field(strict=True)
    email: str
    password: str
    name: str

    @field_validator("email")
    @classmethod
    def validate_email(cls, v: str) -> str:
        v = (v or "").strip().lower()
        if len(v) > 254 or not re.fullmatch(account_mail.EMAIL, v):
            raise ValueError("Please enter a valid email address.")
        return v

    @field_validator("name")
    @classmethod
    def validate_name(cls, v: str) -> str:
        v = (v or "").strip()
        if not v:
            raise ValueError("Name is required.")
        return v

class AuthLoginInput(BaseModel):
    email: str
    password: str

    @field_validator("email")
    @classmethod
    def validate_email(cls, v: str) -> str:
        v = (v or "").strip().lower()
        if not v or len(v) > 254 or "@" not in v:
            raise ValueError("Please enter a valid email address.")
        return v


# --------------------------------------------------------------------------- #
# Authentication Dependency
# --------------------------------------------------------------------------- #
# Every protected endpoint must pass through `get_current_user`. This is the
# single chokepoint that verifies the JWT signature, expiry, and that the
# account still exists in the database. Relying on client-side checks alone
# means anyone who can send a raw HTTP request bypasses all access control.
def get_current_user(request: Request) -> dict:
    auth_header = request.headers.get("Authorization", "")
    token = None
    if auth_header[:7].lower() == "bearer ":
        token = auth_header[7:].strip()
    if not token:
        raise HTTPException(status_code=401, detail="Authentication required. Please log in.")

    try:
        payload = jwt.decode(
            token, JWT_SECRET, algorithms=[JWT_ALGORITHM],
            issuer=JWT_ISSUER, audience=JWT_AUDIENCE,
            options={"require": ["sub", "jti", "exp", "iat", "iss", "aud"]},
        )
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Session expired. Please log in again.")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid or tampered token. Access denied.")

    subject = payload["sub"]
    if (not isinstance(subject, str) or not subject.isascii() or not subject.isdecimal()
            or len(subject) > 19 or int(subject) > 2**63 - 1 or not isinstance(payload["jti"], str)):
        raise HTTPException(status_code=401, detail="Invalid account identity.")

    with closing(sqlite3.connect(DATABASE_PATH())) as conn, conn:
        conn.row_factory = sqlite3.Row
        now = time.time()
        user = conn.execute("""
            SELECT users.id, users.email, users.name FROM users
            JOIN auth_sessions s ON s.user_id = users.id
            WHERE users.id = ? AND s.jti = ? AND s.last_active > ? AND s.expires_at > ?
        """, (int(subject), payload["jti"], now - SESSION_IDLE_SECONDS, now)).fetchone()
        if not user or payload.get("email", user["email"]) != user["email"]:
            raise HTTPException(status_code=401, detail="Session unavailable. Please sign in again.")
        # Background validation must never keep an idle tab signed in.
        if request.scope["route"].path not in ("/auth/validate", "/auth/logout"):
            conn.execute("UPDATE auth_sessions SET last_active = MAX(last_active, ?) WHERE jti = ?",
                         (now, payload["jti"]))
        supervised = guardian.supervised(conn, user["id"])
    request.state.session_id = payload["jti"]

    return {
        "user_id": user["id"],
        "supervised": supervised,
        "email": user["email"],
        "name": user["name"],
    }


# --------------------------------------------------------------------------- #
# Rate Limiting
# --------------------------------------------------------------------------- #
# Per-IP sliding-window limiter. The assessment and mentor endpoints are
# expensive (multiple LLM calls + searches), so we cap them to stop abuse
# and to protect the free-tier API credits.
class RateLimiter:
    """Simple per-key fixed-window rate limiter (in-memory, process-local)."""

    def __init__(self, max_calls: int, window_seconds: int):
        self.max_calls = max_calls
        self.window_seconds = window_seconds
        self._buckets: dict = defaultdict(list)
        self._lock = threading.Lock()

    def allow(self, key: str) -> bool:
        now = time.monotonic()
        with self._lock:
            window_start = now - self.window_seconds
            if key not in self._buckets and len(self._buckets) >= 10000:
                for stale in [k for k, times in self._buckets.items() if times[-1] <= window_start]:
                    del self._buckets[stale]
                if len(self._buckets) >= 10000:
                    return False
            self._buckets[key] = [t for t in self._buckets[key] if t > window_start]
            if len(self._buckets[key]) >= self.max_calls:
                return False
            self._buckets[key].append(now)
            return True

    def reset(self, key: str) -> None:
        with self._lock:
            self._buckets.pop(key, None)


SIGNUP_LIMITER = RateLimiter(5, 600)
LOGIN_LIMITER = RateLimiter(30, 600)
ACCOUNT_LIMITER = RateLimiter(5, 1800)
ASSESSMENT_LIMITER = RateLimiter(max_calls=10, window_seconds=3600)   # 10 assessments / hour
MENTOR_LIMITER = RateLimiter(max_calls=60, window_seconds=3600)       # 60 mentor chats / hour

account_mail.install(app, DATABASE_PATH, get_current_user, PASSWORDS, RateLimiter, ACCOUNT_LIMITER)


def rate_limit(request: Request, limiter: RateLimiter, detail: str) -> None:
    """Raises 429 when the caller has exceeded their quota."""
    client_ip = request.client.host if request.client else "unknown"
    if not limiter.allow(client_ip):
        raise HTTPException(status_code=429, detail=detail)


# --------------------------------------------------------------------------- #
# Input Validation for the Assessment Intake
# --------------------------------------------------------------------------- #
VALID_STREAMS = {"PCM", "PCB", "Commerce", "Arts", "PCM (Physics, Chemistry, Maths)",
                 "PCB (Physics, Chemistry, Biology)", "Commerce with Maths", "Commerce without Maths",
                 "Arts / Humanities"}
MAX_FIELD_LENGTH = 500


def validate_assessment_fields(profile: dict) -> None:
    """Rejects malformed or over-long intake fields before they reach the LLM."""
    required = ["name", "stream", "marks", "favorite_subjects", "interests",
                "career_goals", "budget", "preferred_location"]
    for field in required:
        val = profile.get(field)
        if val is None or not str(val).strip():
            raise HTTPException(status_code=400, detail=f"Missing required field: {field}")
        if len(str(val)) > MAX_FIELD_LENGTH:
            raise HTTPException(
                status_code=400,
                detail=f"Field '{field}' exceeds the {MAX_FIELD_LENGTH} character limit.",
            )

    stream = str(profile.get("stream", "")).strip()
    if stream not in VALID_STREAMS:
        raise HTTPException(
            status_code=400,
            detail="Invalid stream. Choose PCM, PCB, Commerce or Arts.",
        )

student_api.install(app, global_db, DATABASE_PATH, get_current_user, validate_assessment_fields,
                    rate_limit, ASSESSMENT_LIMITER, authenticated_work, StudentProfileInput)


def _safe_access_log(record):
    # Uvicorn passes the client address and full request target as arguments.
    if isinstance(record.args, tuple) and len(record.args) == 5:
        _, method, _, version, status = record.args
        record.args = ("-", method, "/[private]", version, status)
        return True
    return False


logging.getLogger("uvicorn.access").addFilter(_safe_access_log)
logger = logging.getLogger("careerpilot.api")


@app.exception_handler(RequestValidationError)
async def invalid_input(request: Request, exc: RequestValidationError):
    # Default validation errors can echo submitted values, including passwords.
    return JSONResponse(status_code=422, content={"detail": "Check the required fields and their formats."})


@app.middleware("http")
async def safe_server_errors(request: Request, call_next):
    try:
        response = await call_next(request)
        if request.url.path.startswith(("/auth/", "/guardian/")) or request.headers.get("authorization"):
            response.headers["Cache-Control"] = "private, no-store"
        if response.status_code < 500:
            return response
        status = response.status_code
    except Exception:
        status = 500
    reference = uuid4().hex
    route = getattr(request.scope.get("route"), "path", "unmatched")
    logger.error("Request failed route=%s status=%d reference=%s", route, status, reference)
    return JSONResponse(
        status_code=status,
        headers={"Cache-Control": "no-store"},
        content={"detail": f"Request failed. Please retry. Reference {reference}", "error_id": reference},
    )


# Enable CORS for the React frontend integration.
# allow_origins MUST be an explicit list when allow_credentials=True. A wildcard
# origin with credentials is rejected by browsers and effectively grants every
# site credentialed access to this API.
CORS_ORIGINS = [
    "http://localhost:3000",
    "http://localhost:5173",
    "http://127.0.0.1:3000",
    "http://127.0.0.1:5173",
    "https://careerpilot-frontend.vercel.app",
    "https://careerpilot-frontend-1.onrender.com",
]
CORS_ORIGINS = [o.strip() for o in os.getenv("CORS_ORIGINS", "").split(",") if o.strip()] or CORS_ORIGINS

app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["GET", "POST", "DELETE", "HEAD", "OPTIONS"],
    allow_headers=["Authorization", "Content-Type", "X-Requested-With"],
)


@app.api_route("/", methods=["GET", "HEAD"])
def root():
    """Root status endpoint supporting GET and HEAD for uptime monitors."""
    return {
        "service": "CareerPilot AI Backend",
        "status": "online",
        "endpoints": {
            "assessment": "POST /assessment",
            "report": "GET /report/{session_id}",
            "health": "GET /health"
        }
    }


@app.api_route("/health", methods=["GET", "HEAD"])
def health_check():
    """Returns runtime health, model status, and database info supporting GET and HEAD."""
    return {
        "status": "healthy",
        "llm_live": global_llm.is_live,
        "llm_model": global_llm.model,
        "search_live": global_search.is_live,
        "email_available": account_mail.enabled()
    }


@app.post("/auth/signup")
def signup(data: AuthSignupInput, request: Request):
    rate_limit(request, SIGNUP_LIMITER, "Too many registrations. Try again later.")
    if not data.adult_account and not data.guardian_code:
        raise HTTPException(403, "Use private exploration without an account.")
    email = data.email
    if not 15 <= len(data.password) <= 128 or len(set(data.password.strip())) < 2:
        raise HTTPException(status_code=400, detail="Use a varied passphrase of 15 to 128 characters.")
    pwd_hash = PASSWORDS.hash(data.password)
    try:
        with closing(sqlite3.connect(DATABASE_PATH())) as conn, conn:
            cursor = conn.cursor()
            cursor.execute(
                "INSERT INTO users (email, name, password_hash) VALUES (?, ?, ?)",
                (email, data.name.strip(), pwd_hash)
            )
            user_id = cursor.lastrowid
            guardian.bind(conn, user_id, email, data.adult_account, data.guardian_code)
    except sqlite3.IntegrityError:
        raise HTTPException(status_code=400, detail="An account with this email already exists.")
    
    token = issue_token(user_id)
    return {
        "status": "success",
        "message": "Account created successfully.",
        "token": token,
        "user": {
            "id": user_id,
            "supervised": not data.adult_account,
            "email": email,
            "name": data.name.strip()
        }
    }


@app.post("/auth/login")
def login(data: AuthLoginInput, request: Request):
    rate_limit(request, LOGIN_LIMITER, "Too many login attempts. Try again later.")
    email = data.email
    if not ACCOUNT_LIMITER.allow(email):
        raise HTTPException(status_code=423, detail="Account temporarily locked. Try again later.")

    with closing(sqlite3.connect(DATABASE_PATH())) as conn, conn:
        conn.row_factory = sqlite3.Row
        user = conn.execute("SELECT * FROM users WHERE email = ?", (email,)).fetchone()
        valid, replacement = False, None
        if len(data.password) <= 128:
            if user is None:
                PASSWORDS.dummy_verify()
            else:
                stored = user["password_hash"]
                # Legacy bcrypt ignores bytes after 72. Never migrate a truncated match.
                if PASSWORDS.identify(stored) != "bcrypt" or len(data.password.encode()) <= 72:
                    valid, replacement = PASSWORDS.verify_and_update(data.password, stored)
        if not valid:
            raise HTTPException(status_code=401, detail="Invalid email or password.")
        supervised = guardian.supervised(conn, user["id"])
        if replacement:
            conn.execute("UPDATE users SET password_hash = ? WHERE id = ? AND password_hash = ?",
                         (replacement, user["id"], stored))

    ACCOUNT_LIMITER.reset(email)
    return {
        "status": "success",
        "message": "Logged in successfully.",
        "token": issue_token(user["id"]),
        "user": {"id": user["id"], "email": user["email"], "name": user["name"], "supervised": supervised},
    }


class AcademicProfile(BaseModel, extra="forbid"):
    board: Literal["cbse", "cisce", "state", "ib_cambridge"]
    stream: Literal["pcm", "pcb", "commerce_math", "commerce", "arts"]
    marks: float = Field(strict=True, ge=0, le=100, allow_inf_nan=False)


@app.get("/auth/profile")
def read_profile(current_user: dict = Depends(get_current_user)):
    with closing(sqlite3.connect(DATABASE_PATH())) as conn:
        conn.row_factory = sqlite3.Row
        row = conn.execute(
            "SELECT board, stream, marks FROM academic_profiles WHERE user_id = ?",
            (current_user["user_id"],),
        ).fetchone()
    return {"name": current_user["name"], "email": current_user["email"],
            "academic": dict(row) if row else None}


@app.post("/auth/profile")
def save_profile(profile: AcademicProfile, current_user: dict = Depends(get_current_user)):
    with closing(sqlite3.connect(DATABASE_PATH())) as conn, conn:
        conn.execute("PRAGMA foreign_keys = ON")
        conn.execute("""
            INSERT INTO academic_profiles (user_id, board, stream, marks) VALUES (?, ?, ?, ?)
            ON CONFLICT(user_id) DO UPDATE SET
                board = excluded.board, stream = excluded.stream, marks = excluded.marks
        """, (current_user["user_id"], profile.board, profile.stream, profile.marks))
    return {"academic": profile}


@app.get("/auth/export")
def export_account(response: Response, current_user: dict = Depends(get_current_user)):
    owner = {"uid": current_user["user_id"], "email": current_user["email"]}
    with closing(sqlite3.connect(DATABASE_PATH())) as conn, conn:
        conn.row_factory = sqlite3.Row
        conn.execute("BEGIN")
        profile = conn.execute("SELECT name, email FROM users WHERE id = :uid", owner).fetchone()
        if profile is None:
            raise HTTPException(401, "Session expired.")
        academic = conn.execute(
            "SELECT board, stream, marks FROM academic_profiles WHERE user_id = :uid", owner
        ).fetchone()
        preferences = student_api.alerts(conn, owner["uid"])
        reports = conn.execute("""
            SELECT created_at, updated_at, stream, recommended_degree, report_markdown, state_json,
                   (SELECT mask FROM study_progress p WHERE p.session_id=career_sessions.session_id) AS progress_mask
            FROM career_sessions WHERE """ + global_db._REPORT_OWNER +
            " ORDER BY created_at, session_id", owner).fetchall()
        messages = conn.execute("""
            SELECT created_at, role, content FROM mentor_messages JOIN mentor_owners ON message_id=id
            WHERE user_id=:uid AND lower(user_email) = lower(:email) AND role IN ('user', 'assistant')
            ORDER BY id
        """, owner).fetchall()
    response.headers["Content-Disposition"] = 'attachment; filename="careerpilot.json"'
    exported = []
    for row in reports:
        item = dict(row)
        state = json.loads(item.pop("state_json"))
        recommendation = state.get("recommendation") or {}
        if recommendation.get("version") == 2:
            profile_data = state.get("profile", {})
            item["answers"] = {field: profile_data[field] for field in (
                "name", "stream", "favorite_subjects", "interests", "career_goals", "marks",
                "budget", "preferred_location") if field in profile_data}
            item["report_markdown"] = pathways.explain(pathways.refresh(recommendation))["report"]
        mask = item.pop("progress_mask") or 0
        item["completed_activities"] = [i + 1 for i in range(3) if mask & (1 << i)]
        exported.append(item)
    return {"profile": {**dict(profile), "academic": dict(academic) if academic else None},
            "reports": exported,
            "notifications": preferences,
            "mentor_history": [dict(row) for row in messages]}


class DeleteAccountInput(BaseModel, extra="forbid"):
    password: str = Field(min_length=1, max_length=128)
    confirmation: Literal["DELETE"]


@contextmanager
def reauthenticated_transaction(data, request, current_user):
    uid, email = current_user["user_id"], current_user["email"]
    rate_limit(request, LOGIN_LIMITER, "Too many attempts. Try again later.")
    if not ACCOUNT_LIMITER.allow(email):
        raise HTTPException(423, "Too many attempts. Try again later.")
    with closing(sqlite3.connect(DATABASE_PATH())) as conn, conn:
        row = conn.execute("SELECT password_hash FROM users WHERE id=?", (uid,)).fetchone()
        if (not row or (PASSWORDS.identify(row[0]) == "bcrypt" and len(data.password.encode()) > 72)
                or not PASSWORDS.verify(data.password, row[0])):
            raise HTTPException(403, "Incorrect password.")
        conn.execute("BEGIN IMMEDIATE")
        now = time.time()
        if not conn.execute("""
            SELECT 1 FROM users u JOIN auth_sessions s ON u.id=s.user_id
            WHERE u.id=? AND u.email=? AND u.password_hash=? AND s.jti=?
              AND s.expires_at>? AND s.last_active>?
        """, (uid, email, row[0], request.state.session_id, now, now-SESSION_IDLE_SECONDS)).fetchone():
            raise HTTPException(401, "Sign in again.")
        yield conn, uid, email
    ACCOUNT_LIMITER.reset(email)


class PasswordChangeInput(BaseModel, extra="forbid"):
    password: str = Field(min_length=1, max_length=128)
    new_password: str = Field(min_length=15, max_length=128)


@app.post("/auth/password")
def change_password(data: PasswordChangeInput, request: Request,
                    current_user: dict = Depends(get_current_user)):
    if data.password == data.new_password or len(set(data.new_password.strip())) < 2:
        raise HTTPException(400, "Choose a different, varied passphrase.")
    with reauthenticated_transaction(data, request, current_user) as (conn, uid, _):
        conn.execute("UPDATE users SET password_hash=? WHERE id=?", (PASSWORDS.hash(data.new_password), uid))
        conn.execute("DELETE FROM account_links WHERE user_id=?", (uid,))
        conn.execute("DELETE FROM auth_sessions WHERE user_id=?", (uid,))
    return {"status": "password_changed"}


@app.post("/auth/delete")
def delete_account(data: DeleteAccountInput, request: Request,
                   current_user: dict = Depends(get_current_user)):
    with reauthenticated_transaction(data, request, current_user) as (conn, uid, email):
        erase_account(conn, uid, email)
    return {"status": "deleted"}


def erase_account(conn, uid, email):
    owner = {"uid": uid, "email": email}
    conn.execute("DELETE FROM career_sessions WHERE " + global_db._REPORT_OWNER, owner)
    conn.execute("DELETE FROM mentor_messages WHERE id IN "
                 "(SELECT message_id FROM mentor_owners WHERE user_id=:uid)", owner)
    for table in ("academic_profiles", "auth_sessions", "verified_accounts", "account_links",
                  "student_alerts", "guardian_grants"):
        conn.execute(f"DELETE FROM {table} WHERE user_id=?", (uid,))
    conn.execute("DELETE FROM users WHERE id=?", (uid,))


WITHDRAW_LIMIT = RateLimiter(10, 900)
INVITE_LIMIT = RateLimiter(20, 900)


@app.post("/guardian/check")
def check_invite(data: account_mail.Link, request: Request):
    rate_limit(request, INVITE_LIMIT, "Please wait before trying again.")
    with closing(sqlite3.connect(DATABASE_PATH())) as conn, conn:
        guardian.purge(conn)
        if not conn.execute("SELECT 1 FROM guardian_grants WHERE invitation=? AND notice=?",
                            (account_mail.digest(data.token), guardian.NOTICE)).fetchone():
            raise HTTPException(400, "Invalid or expired student code.")
    return {"status": "valid"}


@app.post("/guardian/withdraw")
def withdraw(data: account_mail.Link, request: Request):
    rate_limit(request, WITHDRAW_LIMIT, "Please wait before trying again.")
    with closing(sqlite3.connect(DATABASE_PATH())) as conn, conn:
        conn.execute("BEGIN IMMEDIATE")
        key = account_mail.digest(data.token)
        row = conn.execute("""SELECT g.user_id, u.email FROM guardian_grants g
            LEFT JOIN users u ON u.id=g.user_id WHERE g.withdrawal=?""", (key,)).fetchone()
        if not row:
            raise HTTPException(400, "Invalid or already withdrawn key.")
        if row[0] is not None:
            erase_account(conn, *row)
        else:
            conn.execute("DELETE FROM guardian_grants WHERE withdrawal=?", (key,))
    return {"status": "withdrawn"}


@app.post("/auth/logout")
def logout(request: Request, current_user: dict = Depends(get_current_user)):
    with closing(sqlite3.connect(DATABASE_PATH())) as conn, conn:
        conn.execute("DELETE FROM auth_sessions WHERE jti = ? AND user_id = ?",
                     (request.state.session_id, current_user["user_id"]))
    return {"status": "signed_out"}


@app.post("/auth/activity", status_code=204)
def record_activity(current_user: dict = Depends(get_current_user)):
    return Response(status_code=204)


@app.get("/auth/validate")
def validate_session(current_user: dict = Depends(get_current_user), email: Optional[str] = None):
    if email and email.strip().lower() != current_user["email"]:
        raise HTTPException(status_code=401, detail="Token does not match provided user identity.")
    return {"valid": True, "user": {"id": current_user["user_id"],
                                   "supervised": current_user["supervised"],
                                   "email": current_user["email"], "name": current_user["name"]}}


@app.post("/assessment")
def create_career_assessment(
    profile: StudentProfileInput,
    request: Request,
    current_user: dict = Depends(get_current_user),
):
    """
    Submits student profile and runs the 4-agent LangGraph workflow:
    Planner -> Aptitude -> (Conditional Check) -> Pathway -> Guidance.
    Returns complete recommendation, confidence score, and blackboard execution logs.

    AUTHENTICATED ONLY. The student's identity is taken from the JWT, not from
    the request body: a client-supplied `user_email` is treated as a hint at
    most, and a mismatch with the token is rejected. This is what makes session
    isolation real instead of merely claimed.
    """
    # Rate limit the expensive multi-agent pipeline per caller
    if current_user["supervised"] or os.getenv("DISABLE_LEGACY_API", "1") != "0":
        raise HTTPException(410, "Use the current assessment form.")
    rate_limit(request, ASSESSMENT_LIMITER,
               "Too many assessments. Please wait before running another evaluation.")

    try:
        # Extract student dictionary from Pydantic model
        student_data = profile.model_dump() if hasattr(profile, "model_dump") else profile.__dict__

        # Bind the session to the authenticated user's identity.
        body_email = (student_data.get("user_email") or "").strip().lower()
        token_email = (current_user.get("email") or "").strip().lower()
        if body_email and body_email != token_email:
            raise HTTPException(
                status_code=403,
                detail="The user_email in your request does not match your logged-in account.",
            )
        student_data["user_email"] = token_email
        student_data["user_id"] = current_user.get("user_id")

        # Validate field shapes before they reach the LLM
        validate_assessment_fields(student_data)

        # Execute LangGraph pipeline from careerpilot_agent_library
        with authenticated_work(current_user["user_id"]):
            result = run_career_guidance(student_data)
        return result
    except SessionOwnerConflict:
        raise HTTPException(status_code=409, detail="Assessment conflict. Please retry.") from None


def _read_report(session_id: str, format: str, owner: dict):
    session_record = global_db.owned_report(
        session_id, user_id=owner["user_id"], email=owner["email"]
    )
    if not session_record:
        raise HTTPException(status_code=404, detail="Report not found")

    report_markdown = session_record.get("report_markdown") or ""
    state = session_record.get("state") or {}
    if (state.get("recommendation") or {}).get("version") == 2:
        state["recommendation"] = pathways.refresh(state["recommendation"])
        report_markdown = pathways.explain(state["recommendation"])["report"]
    if format in ("text", "raw", "markdown"):
        return PlainTextResponse(content=report_markdown, media_type="text/markdown",
                                 headers={"Cache-Control": "private, no-store"})

    recommendation = state.get("recommendation") or {
        "recommended_degree": session_record.get("recommended_degree", "Career Guidance Trajectory"),
        "career_stream": session_record.get("stream", "Class 12 Pathway"),
        "confidence": session_record.get("confidence", 0.0),
        "primary_job_roles": [],
        "reasoning": "",
        "backup_degrees": []
    }
    pathway_research = state.get("pathway") or {}
    with closing(sqlite3.connect(DATABASE_PATH())) as conn:
        progress = conn.execute("SELECT mask FROM study_progress WHERE session_id=?", (session_id,)).fetchone()

    return {
        "session_id": session_record.get("session_id", session_id),
        "student_name": session_record.get("student_name", "Student Candidate"),
        "stream": session_record.get("stream", "Class 12 Stream"),
        "confidence": session_record.get("confidence", 0.0),
        "recommendation": recommendation,
        "pathway_research": pathway_research,
        "completed": [i for i in range(3) if progress and progress[0] & (1 << i)],
        "report_markdown": report_markdown,
        "created_at": session_record.get("created_at", "")
    }


@app.get("/report/{session_id}")
def get_report_by_path(session_id: str, response: Response, format: str = "json",
                       current_user: dict = Depends(get_current_user)):
    response.headers["Cache-Control"] = "private, no-store"
    return _read_report(session_id, format, current_user)


@app.get("/report")
def get_report_query(
    response: Response,
    session_id: Optional[str] = None,
    user_email: Optional[str] = None,
    format: str = "json",
    current_user: dict = Depends(get_current_user),
):
    response.headers["Cache-Control"] = "private, no-store"
    if user_email and user_email.strip().lower() != current_user["email"].lower():
        raise HTTPException(status_code=403, detail="Report access denied")
    if session_id is not None:
        return _read_report(session_id, format, current_user)

    recent_sessions = global_db.owned_report_summaries(
        user_id=current_user["user_id"], email=current_user["email"]
    )
    return {
        "message": "Specify ?session_id=... to fetch a specific report",
        "recent_sessions": recent_sessions
    }


# --------------------------------------------------------------------------- #
# Career Mentor AI Endpoints
# --------------------------------------------------------------------------- #

@app.exception_handler(MentorSessionUnavailable)
async def mentor_session_unavailable(request: Request, exc: MentorSessionUnavailable):
    return JSONResponse(status_code=404, content={"detail": "Assessment not found"})


class MentorChatRequest(BaseModel):
    message: str = Field(max_length=2000)
    remember: bool = Field(default=False, strict=True)
    session_id: Optional[str] = None
    user_email: Optional[str] = None


@app.post("/mentor/chat")
def mentor_chat(
    req: MentorChatRequest,
    request: Request,
    current_user: dict = Depends(get_current_user),
):
    """
    Career Mentor AI: Conversational Guidance Endpoint.
    Context-aware dialogue answering student follow-up questions,
    explaining recommendations, providing study roadmaps, and utilizing Pathway Agent tools.

    AUTHENTICATED ONLY. The caller's identity comes from the JWT; a client-supplied
    `user_email` is a hint at most and a mismatch is rejected, so one student can
    never read or steer another student's mentor conversation.
    """
    if not req.message or not req.message.strip():
        raise HTTPException(status_code=400, detail="Message cannot be empty.")

    rate_limit(request, MENTOR_LIMITER,
               "Too many mentor messages. Please slow down and try again shortly.")

    token_email = (current_user.get("email") or "").strip().lower()
    body_email = (req.user_email or "").strip().lower()
    if body_email and body_email != token_email:
        raise HTTPException(
            status_code=403,
            detail="The user_email in your request does not match your logged-in account.",
        )

    try:
        with authenticated_work(current_user["user_id"]):
            session = global_db.mentor_session(req.session_id, user_id=current_user["user_id"], email=token_email)
            if session and session["state"].get("recommendation", {}).get("version") == 2:
                reply = student_api.mentor_response(session, req.message)
                sid = session["session_id"]
                if req.remember:
                    global_db.save_exchange(sid, token_email, req.message, reply)
                return {"response": reply, "has_assessment": True, "session_id": sid,
                        "agent_used": "Report guide", "sources": []}
            if not session:
                return {"response": "Complete an assessment before asking about your options.",
                        "has_assessment": False, "sources": []}
            if current_user["supervised"] or os.getenv("DISABLE_LEGACY_API", "1") != "0":
                return {"response": "Retake the assessment to use the current report guide.",
                        "session_id": session["session_id"], "has_assessment": True, "sources": []}
            return run_career_mentor(
                user_message=req.message.strip(), session_id=req.session_id,
                user_id=current_user["user_id"], user_email=token_email,
            )
    except SessionOwnerConflict:
        raise HTTPException(409, "Account no longer available.") from None


@app.get("/mentor/history")
def get_mentor_history(
    request: Request,
    session_id: Optional[str] = Query(None, description="Session ID"),
    user_email: Optional[str] = Query(None, description="User Email"),
    current_user: dict = Depends(get_current_user),
):
    """
    Retrieves preserved conversation memory for the Career Mentor.
    Scoped to the authenticated user only.
    """
    token_email = (current_user.get("email") or "").strip().lower()
    body_email = (user_email or "").strip().lower()
    if body_email and body_email != token_email:
        raise HTTPException(
            status_code=403,
            detail="The user_email in your request does not match your logged-in account.",
        )

    with authenticated_work(current_user["user_id"]):
        history = global_db.get_mentor_history(session_id=session_id, user_email=token_email, limit=30)
    return {"history": history}


@app.delete("/mentor/history")
def clear_mentor_history(
    request: Request,
    session_id: Optional[str] = Query(None, description="Session ID"),
    user_email: Optional[str] = Query(None, description="User Email"),
    current_user: dict = Depends(get_current_user),
):
    """
    Clears preserved conversation memory for the Career Mentor.
    Scoped to the authenticated user only.
    """
    token_email = (current_user.get("email") or "").strip().lower()
    body_email = (user_email or "").strip().lower()
    if body_email and body_email != token_email:
        raise HTTPException(
            status_code=403,
            detail="The user_email in your request does not match your logged-in account.",
        )

    with authenticated_work(current_user["user_id"]):
        success = global_db.clear_mentor_history(session_id=session_id, user_email=token_email)
    return {"status": "cleared" if success else "failed"}


@app.get("/mentor/starters")
def get_mentor_starters(
    request: Request,
    session_id: Optional[str] = Query(None, description="Session ID"),
    user_email: Optional[str] = Query(None, description="User Email"),
    current_user: dict = Depends(get_current_user),
):
    """
    Returns dynamically tailored conversation starters based on the student's 12th stream.
    Scoped to the authenticated user's latest session.
    """
    token_email = (current_user.get("email") or "").strip().lower()
    body_email = (user_email or "").strip().lower()
    if body_email and body_email != token_email:
        raise HTTPException(
            status_code=403,
            detail="The user_email in your request does not match your logged-in account.",
        )

    stream = "PCM"
    degree = ""
    session = global_db.mentor_session(session_id, user_id=current_user["user_id"], email=token_email)

    if session:
        stream = session.get("stream") or session.get("state", {}).get("profile", {}).get("stream", "PCM")
        degree = session.get("recommended_degree") or ""

    if session and session["state"].get("recommendation", {}).get("version") == 2:
        starters = ["Why did this field fit?", "Compare options", "Plan a project", "Check my budget"]
    else:
        starters = global_mentor.get_dynamic_starters(stream, degree)
    return {"starters": starters, "stream": stream, "recommended_degree": degree}


if __name__ == "__main__":
    import uvicorn  # type: ignore
    # Allows running directly via `python main.py`
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)

