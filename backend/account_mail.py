"""Purpose-bound account links. No provider connection until a user requests mail."""
from contextlib import closing
from email.message import EmailMessage
from hashlib import sha256
import logging
import os
import re
import secrets
import smtplib
import sqlite3
import ssl
import time
from typing import Literal
from urllib.parse import urlsplit

from fastapi import BackgroundTasks, Depends, HTTPException, Request
from pydantic import BaseModel, Field

EMAIL = r"^[A-Za-z0-9._+%-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$"


class Address(BaseModel, extra="forbid"):
    email: str = Field(pattern=EMAIL, max_length=254)


class Link(BaseModel, extra="forbid"):
    token: str = Field(pattern=r"^[A-Za-z0-9_-]{43}$")


class Reset(Link):
    new_password: str = Field(min_length=15, max_length=128)


def init(conn):
    conn.execute("""CREATE TABLE IF NOT EXISTS account_links (
        digest TEXT PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        purpose TEXT NOT NULL, expires INTEGER NOT NULL, UNIQUE(user_id,purpose))""")
    conn.execute("""CREATE TABLE IF NOT EXISTS verified_accounts (
        user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
        verified_at INTEGER NOT NULL)""")


def origin():
    value = os.getenv("PUBLIC_APP_URL", "").rstrip("/")
    url = urlsplit(value)
    if (url.scheme != "https" or not url.hostname or url.username or url.password or
            url.path or url.query or url.fragment or any(c.isspace() for c in value)):
        return ""
    return value


def enabled():
    return bool(origin() and re.fullmatch(EMAIL, os.getenv("SMTP_FROM", "")) and
                all(os.getenv(key) for key in ("SMTP_HOST", "SMTP_USER", "SMTP_PASSWORD")))


def deliver(address, purpose, token):
    mail = EmailMessage()
    mail["From"] = os.environ["SMTP_FROM"]
    mail["To"] = address
    title = "Reset your password" if purpose == "reset-password" else "Verify your email"
    mail["Subject"] = "CareerPilot | " + title
    mail.set_content(f"{title} within 15 minutes.\n{origin()}/{purpose}#token={token}\n"
                     "If you didn't request this link, ignore this message.")
    with smtplib.SMTP_SSL(os.environ["SMTP_HOST"], 465, timeout=12,
                          context=ssl.create_default_context()) as smtp:
        smtp.login(os.environ["SMTP_USER"], os.environ["SMTP_PASSWORD"])
        smtp.send_message(mail)


def digest(token):
    return sha256(token.encode()).hexdigest()


def issue(path, email, purpose: Literal["reset-password", "verify-email"], uid=None):
    token = secrets.token_urlsafe(32)
    with closing(sqlite3.connect(path)) as conn, conn:
        conn.execute("BEGIN IMMEDIATE")
        row = conn.execute("SELECT id FROM users WHERE email=?", (email,)).fetchone()
        if not row or (uid is not None and uid != row[0]):
            return
        conn.execute("DELETE FROM account_links WHERE expires<=?", (int(time.time()),))
        conn.execute("INSERT OR REPLACE INTO account_links VALUES (?,?,?,?)",
                     (digest(token), row[0], purpose, int(time.time()) + 900))
    try:
        deliver(email, purpose, token)
    except Exception:
        logging.getLogger("careerpilot.api").warning("Account email delivery failed")
        with closing(sqlite3.connect(path)) as conn, conn:
            conn.execute("DELETE FROM account_links WHERE digest=?", (digest(token),))


def install(app, database, current_user, passwords, limiter, account_limiter):
    ip_limit = limiter(15, 900)
    address_limit = limiter(3, 900)
    attempts = limiter(30, 900)

    def enqueue(tasks, request, email, purpose, uid=None):
        if not enabled():
            raise HTTPException(503, "Email delivery is unavailable. Try again later.")
        if not ip_limit.allow(request.client.host):
            raise HTTPException(429, "Too many requests. Please wait.")
        if address_limit.allow(purpose + ":" + email):
            tasks.add_task(issue, database(), email, purpose, uid)
        return {"status": "accepted"}

    @app.post("/auth/reset/request", status_code=202)
    def request_reset(data: Address, request: Request, tasks: BackgroundTasks):
        return enqueue(tasks, request, data.email.lower(), "reset-password")

    @app.post("/auth/verify/request", status_code=202)
    def request_verification(request: Request, tasks: BackgroundTasks, user=Depends(current_user)):
        return enqueue(tasks, request, user["email"], "verify-email", user["user_id"])

    @app.get("/auth/verification")
    def verification(user=Depends(current_user)):
        with closing(sqlite3.connect(database())) as conn:
            found = conn.execute("SELECT 1 FROM verified_accounts WHERE user_id=?",
                                 (user["user_id"],)).fetchone()
        return {"verified": bool(found), "available": enabled()}

    def consume(request, token, purpose, password=None):
        if not attempts.allow(request.client.host):
            raise HTTPException(429, "Too many attempts. Try again later.")
        with closing(sqlite3.connect(database())) as conn, conn:
            conn.execute("BEGIN IMMEDIATE")
            row = conn.execute("""SELECT u.id, u.email FROM account_links l JOIN users u ON u.id=l.user_id
                WHERE digest=? AND purpose=? AND expires>?""",
                (digest(token), purpose, int(time.time()))).fetchone()
            if not row:
                raise HTTPException(400, "This link is invalid or expired. Request a new one.")
            uid, email = row
            conn.execute("DELETE FROM account_links WHERE digest=?", (digest(token),))
            if password is None:
                conn.execute("INSERT OR REPLACE INTO verified_accounts VALUES (?,?)", (uid, int(time.time())))
            else:
                conn.execute("UPDATE users SET password_hash=? WHERE id=?", (passwords.hash(password), uid))
                conn.execute("DELETE FROM auth_sessions WHERE user_id=?", (uid,))
                conn.execute("DELETE FROM account_links WHERE user_id=?", (uid,))
        if password is not None:
            account_limiter.reset(email)
        return {"status": "completed"}

    @app.post("/auth/reset/confirm")
    def reset(data: Reset, request: Request):
        if len(set(data.new_password.strip())) < 2:
            raise HTTPException(400, "Use a varied passphrase.")
        return consume(request, data.token, "reset-password", data.new_password)

    @app.post("/auth/verify/confirm")
    def verify(data: Link, request: Request):
        return consume(request, data.token, "verify-email")
