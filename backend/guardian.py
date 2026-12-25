"""Supervised consent. Only a trusted operator with local database access can issue codes."""
from contextlib import closing
from getpass import getpass, getuser
from pathlib import Path
import re
import secrets
import sqlite3
import time

from fastapi import HTTPException
from account_mail import EMAIL, digest

NOTICE = "guardian-v1"


def init(conn):
    conn.execute("""CREATE TABLE IF NOT EXISTS guardian_grants (
        reference TEXT PRIMARY KEY, reviewer TEXT NOT NULL, notice TEXT NOT NULL,
        signed INTEGER NOT NULL, address TEXT UNIQUE, invitation TEXT UNIQUE,
        withdrawal TEXT UNIQUE NOT NULL, user_id INTEGER UNIQUE REFERENCES users(id) ON DELETE CASCADE
    )""")


def purge(conn):
    conn.execute("DELETE FROM guardian_grants WHERE user_id IS NULL AND signed<=?",
                 (int(time.time()) - 86400,))


def issue(conn, reference, reviewer, email):
    email = email.strip().lower()
    if not re.fullmatch(r"[A-Z0-9-]{8,48}", reference) or not reviewer.strip():
        raise ValueError("Use a non-identifying evidence reference and an authenticated reviewer.")
    if len(email) > 254 or not re.fullmatch(EMAIL, email):
        raise ValueError("Invalid address.")
    invitation, withdrawal = secrets.token_urlsafe(32), secrets.token_urlsafe(32)
    conn.execute("BEGIN IMMEDIATE")
    purge(conn)
    if conn.execute("SELECT 1 FROM users WHERE email=?", (email,)).fetchone():
        raise ValueError("Existing account. Review separately.")
    conn.execute("INSERT INTO guardian_grants VALUES (?,?,?,?,?,?,?,NULL)",
                 (reference, reviewer, NOTICE, int(time.time()), digest(email),
                  digest(invitation), digest(withdrawal)))
    return invitation, withdrawal


def bind(conn, uid, email, adult, code):
    purge(conn)
    if adult:
        if not code and not conn.execute("SELECT 1 FROM guardian_grants WHERE address=?",
                                         (digest(email),)).fetchone():
            return
    elif code:
        changed = conn.execute("""UPDATE guardian_grants SET user_id=?, address=NULL, invitation=NULL
            WHERE address=? AND invitation=? AND notice=? AND user_id IS NULL""",
            (uid, digest(email), digest(code), NOTICE))
        if changed.rowcount == 1:
            return
    raise HTTPException(403, "Use a valid student code for the approved email or explore privately.")


def supervised(conn, uid):
    row = conn.execute("SELECT notice FROM guardian_grants WHERE user_id=?", (uid,)).fetchone()
    if row and row[0] != NOTICE:
        raise HTTPException(403, "Updated guardian consent required.")
    return bool(row)


def replace_key(conn, reference):
    key = secrets.token_urlsafe(32)
    changed = conn.execute("UPDATE guardian_grants SET withdrawal=? WHERE reference=?",
                           (digest(key), reference))
    if changed.rowcount != 1:
        raise ValueError("Unknown reference.")
    return key


if __name__ == "__main__":
    import argparse
    parser = argparse.ArgumentParser(description="Record an in-person guardian review")
    parser.add_argument("database", type=Path)
    parser.add_argument("--replace-key", action="store_true")
    args = parser.parse_args()
    if not args.database.is_file():
        parser.error("Use an existing initialized database.")
    print("Read docs/guardian.md. Check original evidence in person. Never enter ID numbers.")
    for item in ("Adult identity and age verified", "Authority for this student and address verified",
                 "Signed guardian-v1 consent filed securely"):
        if input(item + " (type YES): ") != "YES":
            raise SystemExit("No grant issued.")
    ref = input("Opaque evidence reference: ").strip()
    with closing(sqlite3.connect(args.database)) as db, db:
        if args.replace_key:
            key = replace_key(db, ref)
        else:
            invitation, key = issue(db, ref, getuser(), getpass("Approved student email: "))
    if not args.replace_key:
        print("Student code (24 hours):", invitation)
    print("Private guardian withdrawal key (retain separately):", key)
