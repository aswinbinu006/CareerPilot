"""Authenticated V2 workflows. Only public topic codes reach the reference server."""
import re
import sqlite3
from contextlib import closing
from uuid import UUID, uuid5, NAMESPACE_URL

from fastapi import Depends, HTTPException, Request
from pydantic import BaseModel, Field

from guidance import AnnualCost, Requirement, compare, PATHS
from pathways import generate, reviewed_source, refresh


class Scenario(BaseModel, extra="forbid"):
    budget: int = Field(ge=0, le=100000000, strict=True)
    annual_inr: AnnualCost
    requirements: Requirement | None = None
    marks: float | None = Field(default=None, ge=0, le=100, allow_inf_nan=False)


class Progress(BaseModel, extra="forbid"):
    completed: list[int] = Field(max_length=3)


class Alerts(BaseModel, extra="forbid", strict=True):
    exams: bool = True
    scholarships: bool = True
    reports: bool = True


def alerts(conn, uid):
    row = conn.execute("SELECT preferences FROM student_alerts WHERE user_id=?", (uid,)).fetchone()
    return Alerts.model_validate_json(row[0]) if row else Alerts()


def init(conn):
    conn.execute("""CREATE TABLE IF NOT EXISTS student_alerts (
        user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE, preferences TEXT NOT NULL)""")
    conn.execute("""CREATE TABLE IF NOT EXISTS study_progress (
        session_id TEXT PRIMARY KEY REFERENCES career_sessions(session_id) ON DELETE CASCADE,
        mask INTEGER NOT NULL CHECK(mask BETWEEN 0 AND 7))""")
    conn.execute("""CREATE TRIGGER IF NOT EXISTS cleanup_study_progress
        AFTER DELETE ON career_sessions BEGIN DELETE FROM study_progress WHERE session_id=OLD.session_id; END""")


def install(app, db, database, current_user, validate, rate_limit, limiter, authenticated_work, profile_type):
    class Intake(profile_type):
        request_id: UUID
        consent: bool = Field(strict=True)
        adult_account: bool = Field(strict=True)

    @app.get("/v2/directions")
    def directions():
        # Send everyone the same catalogue. No query, identity or selection is required.
        return [{"name": p.name, "exercise": p.exercise, "subject": p.subject.split("|"),
                 "reference": reviewed_source(p.name)} for p in PATHS]

    @app.get("/v2/demo")
    def demo():
        profile = dict(name="Sample student", stream="PCM", marks="86%", favorite_subjects="Computer Science",
                       interests="building apps and robotics", career_goals="Develop software",
                       budget="INR 120000 per year", preferred_location="Kochi")
        return {"synthetic": True, "profile": profile, "recommendation": generate(profile)["recommendation"]}

    @app.get("/v2/alerts")
    def read_alerts(user=Depends(current_user)):
        with closing(sqlite3.connect(database())) as conn:
            return alerts(conn, user["user_id"])

    @app.post("/v2/alerts")
    def update_alerts(data: Alerts, user=Depends(current_user)):
        with closing(sqlite3.connect(database())) as conn, conn:
            conn.execute("PRAGMA foreign_keys=ON")
            conn.execute("INSERT OR REPLACE INTO student_alerts VALUES (?,?)",
                         (user["user_id"], data.model_dump_json()))
        return data

    @app.post("/v2/assessments")
    def assessment(data: Intake, request: Request, user=Depends(current_user)):
        if not data.consent or data.adult_account == user["supervised"]:
            raise HTTPException(400, "Confirm saving your assessment before continuing.")
        profile = data.model_dump(exclude={"request_id", "consent", "adult_account"})
        validate(profile)
        if profile.get("user_email") and profile["user_email"].strip().lower() != user["email"]:
            raise HTTPException(403, "Account mismatch.")
        marks = profile["marks"].strip()
        if re.fullmatch(r"-?\d+(?:\.\d+)?%?", marks) and not 0 <= float(marks.rstrip("%")) <= 100:
            raise HTTPException(400, "Enter a percentage between 0 and 100.")
        profile.update(user_id=user["user_id"], user_email=user["email"])
        sid = str(uuid5(NAMESPACE_URL, f"careerpilot/{user['user_id']}/{data.request_id}"))
        previous = db.owned_report(sid, user_id=user["user_id"], email=user["email"])
        if previous:
            if previous["state"]["profile"] != profile:
                raise HTTPException(409, "Start a fresh assessment for changed answers.")
            return {"session_id": sid}
        rate_limit(request, limiter, "Please wait before starting another assessment.")
        state = generate(profile)
        state.update(session_id=sid, consent_version=2)
        if user["supervised"]:
            state["guardian_notice"] = "guardian-v1"
        with authenticated_work(user["user_id"]):
            db.save_session(sid, state)
        return {"session_id": sid}

    @app.post("/v2/scenario")
    def scenario(data: Scenario, user=Depends(current_user)):
        return compare({"budget": f"INR {data.budget} per year",
                        "marks": str(data.marks) if data.marks is not None else ""},
                       data.annual_inr, data.requirements)

    @app.delete("/v2/reports/{sid}")
    def remove_report(sid: UUID, user=Depends(current_user)):
        with closing(sqlite3.connect(database())) as conn, conn:
            removed = conn.execute("DELETE FROM career_sessions WHERE session_id=:sid AND "
                                   + db._REPORT_OWNER,
                                   {"uid": user["user_id"], "email": user["email"], "sid": str(sid)})
            if removed.rowcount != 1:
                raise HTTPException(404, "Report unavailable.")
        return {"status": "deleted"}

    @app.post("/v2/progress/{sid}")
    def progress(sid: str, data: Progress, user=Depends(current_user)):
        params = dict(uid=user["user_id"], email=user["email"], sid=sid)
        with closing(sqlite3.connect(database())) as conn, conn:
            conn.execute("BEGIN IMMEDIATE")
            row = conn.execute("SELECT json_array_length(state_json,'$.recommendation.choices') "
                               "FROM career_sessions WHERE session_id=:sid AND " + db._REPORT_OWNER, params).fetchone()
            if not row:
                raise HTTPException(404, "Assessment unavailable.")
            if any(i < 0 or i >= (row[0] or 0) for i in data.completed):
                raise HTTPException(400, "Unknown activity.")
            mask = sum(1 << i for i in set(data.completed))
            conn.execute("INSERT OR REPLACE INTO study_progress VALUES (?,?)", (sid, mask))
        return {"completed": sorted(set(data.completed))}


def mentor_response(session, message):
    recommendation = refresh(session["state"]["recommendation"])
    choices = recommendation["choices"]
    text = message.lower()
    if not choices:
        return recommendation["question"]
    choice = next((c for c in choices if c["name"].lower() in text), None)
    if not choice and len(choices) > 1 and choices[0]["points"] == choices[1]["points"]:
        tied = [c["name"] for c in choices if c["points"] == choices[0]["points"]]
        return "These fields scored equally. Which should we discuss? " + ", ".join(tied)
    choice = choice or choices[0]
    source = recommendation["sources"].get(choice["source"])
    if re.search(r"\b(fees?|budget|cost|scholarships?|tuition)\b", text):
        return (f"Your budget is {recommendation['budget']}. I have no confirmed fees for this course. "
                "Use the comparison on your report with annual tuition and other costs. Subtract only confirmed aid.")
    if re.search(r"\b(colleges?|admissions?|exam|deadline|eligibility|cutoff|apply|universities)\b", text):
        return ("I cannot confirm a college, cutoff, eligibility or deadline from this profile. " +
                (source["fact"] + " " + source["url"] if source else "Check the current university bulletin."))
    if re.search(r"\b(compare|alternatives?|backup|options?)\b", text):
        return "\n\n".join(c["name"] + " — " + c["exercise"] for c in choices)
    if re.search(r"\b(why|fit|points|score|reason|recommendation)\b", text):
        reasons = ", ".join(f"{r['term']} (+{r['points']})" for r in choice["reasons"])
        return f"{choice['name']} matched {reasons}. That gives {choice['points']}/9 for preference overlap. It cannot predict admission."
    if re.search(r"\b(plan|practice|start|project|study|next|skills?)\b", text):
        return choice["name"] + " — " + choice["exercise"]
    return "I cannot support that answer from your report. Ask why a field matched, compare options, plan a project or check costs."
