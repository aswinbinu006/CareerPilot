from contextlib import closing
import sqlite3
from uuid import uuid4

import pytest
import guardian
from tests.test_v2 import cases

pytestmark = [pytest.mark.security, pytest.mark.offline]


def grant(student):
    import main
    with closing(sqlite3.connect(main.DATABASE_PATH())) as db, db:
        return guardian.issue(db, "SYNTHETIC-001", "reviewer", student["email"])


def test_operator_review_requires_all_checks(client, student, monkeypatch, capsys):
    import main
    import runpy
    import sys
    monkeypatch.setattr(sys, "argv", ["guardian.py", str(main.DATABASE_PATH())])
    monkeypatch.setattr("getpass.getuser", lambda: "test-reviewer")
    monkeypatch.setattr("getpass.getpass", lambda _: student["email"])
    monkeypatch.setattr("builtins.input", lambda _: "NO")
    with pytest.raises(SystemExit):
        runpy.run_path(guardian.__file__, run_name="__main__")
    with closing(sqlite3.connect(main.DATABASE_PATH())) as db:
        assert not db.execute("SELECT 1 FROM guardian_grants").fetchone()
    answers = iter(["YES", "YES", "YES", "APPROVED-001"])
    monkeypatch.setattr("builtins.input", lambda _: next(answers))
    runpy.run_path(guardian.__file__, run_name="__main__")
    output = capsys.readouterr().out.splitlines()
    code = output[-2].split()[-1]
    key = output[-1].split()[-1]
    assert client.post("/guardian/check", json={"token": code}).status_code == 200
    with closing(sqlite3.connect(main.DATABASE_PATH())) as db:
        saved = str(db.execute("SELECT * FROM guardian_grants").fetchone())
        assert "test-reviewer" in saved
        assert all(value not in saved for value in (code, key, student["email"]))
    assert client.post("/guardian/withdraw", json={"token": key}).status_code == 200


def test_guardian_lifecycle(client, student):
    import main
    invitation, withdrawal = grant(student)
    minor = dict(student, adult_account=False, guardian_code=invitation)
    signup = "/auth/signup"
    assert client.post(signup, json=student).status_code == 403
    assert client.post(signup, json=dict(minor, email="wrong@example.invalid")).status_code == 403
    assert client.post(signup, json=dict(minor, guardian_code=withdrawal)).status_code == 403
    assert client.post("/guardian/check", json={"token": invitation}).status_code == 200
    result = client.post(signup, json=minor).json()
    assert result["user"]["supervised"]
    assert client.post("/guardian/check", json={"token": invitation}).status_code == 400
    assert client.post(signup, json=dict(minor, email="reuse@example.invalid")).status_code == 403
    headers = {"Authorization": "Bearer " + result["token"]}
    assert client.get("/auth/validate", headers=headers).json()["user"]["supervised"]
    data = dict(cases[0]["profile"], consent=True, adult_account=False, request_id=str(uuid4()))
    assert client.post("/v2/assessments", json=dict(data, adult_account=True), headers=headers).status_code == 400
    assert client.post("/assessment", json=cases[0]["profile"], headers=headers).status_code == 410
    sid = client.post("/v2/assessments", json=data, headers=headers).json()["session_id"]
    chat = dict(session_id=sid, message="Why?", remember=True)
    assert client.post("/mentor/chat", json=chat, headers=headers).status_code == 200
    path = "/guardian/withdraw"
    assert client.post(path, json={"token": invitation}).status_code == 400
    assert client.post(path, json={"token": withdrawal}).status_code == 200
    assert client.post(path, json={"token": withdrawal}).status_code == 400
    assert client.get("/auth/validate", headers=headers).status_code == 401
    with closing(sqlite3.connect(main.DATABASE_PATH())) as db:
        for table in ("guardian_grants", "users", "auth_sessions", "career_sessions", "mentor_messages"):
            assert not db.execute(f"SELECT 1 FROM {table}").fetchone()


def test_reissue_after_review(client, student):
    import main
    _, old = grant(student)
    with closing(sqlite3.connect(main.DATABASE_PATH())) as db, db:
        new = guardian.replace_key(db, "SYNTHETIC-001")
    assert client.post("/guardian/withdraw", json={"token": old}).status_code == 400
    assert client.post("/guardian/withdraw", json={"token": new}).status_code == 200


@pytest.mark.parametrize("action", ["expired", "withdrawn"])
def test_inactive_invitation(client, student, action):
    import main
    code, key = grant(student)
    if action == "expired":
        with closing(sqlite3.connect(main.DATABASE_PATH())) as db, db:
            db.execute("UPDATE guardian_grants SET signed=0")
    else:
        assert client.post("/guardian/withdraw", json={"token": key}).status_code == 200
    assert client.post("/guardian/check", json={"token": code}).status_code == 400
    assert client.post("/auth/signup", json=dict(student, adult_account=False, guardian_code=code)).status_code == 403
