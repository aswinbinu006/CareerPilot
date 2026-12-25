import json
from contextlib import closing
import sqlite3
from pathlib import Path
from uuid import uuid4

import pytest
from guidance import rank, compare

pytestmark = [pytest.mark.offline, pytest.mark.evaluation]
cases = json.loads((Path(__file__).resolve().parents[2] / "evaluations/datasets/synthetic_profiles.json").read_text())["cases"]


@pytest.mark.parametrize("case", cases, ids=lambda c: c["id"])
def test_development_examples(case):
    profile, expected = case["profile"], case["expected"]
    result = rank(profile)
    assert any(item["name"].lower() in expected["families"] for item in result["choices"])
    check = compare(profile, **{k: v for k, v in case["fixture"].items() if k in ("annual_inr", "requirements")})
    assert (result["clarify"] or check["clarify"]) == expected["clarify"]
    for key in ("eligibility", "affordability", "net_cost", "gap"):
        if key in expected:
            assert check[key] == expected[key]
    for item in result["choices"]:
        assert sum(r["points"] for r in item["reasons"]) == item["points"] <= 9


def test_report_workflow(client, registered_student, student):
    headers = {"Authorization": "Bearer " + registered_student["token"]}
    data = dict(cases[0]["profile"], request_id=str(uuid4()), consent=True, adult_account=True)
    endpoint = "/v2/assessments"
    assert client.post(endpoint, headers=headers, json=dict(data, adult_account=False)).status_code == 400
    assert client.post(endpoint, headers=headers, json=dict(data, consent="true")).status_code == 422
    assert client.post(endpoint, json=data).status_code == 401
    assert client.post(endpoint, headers=headers, json=dict(data, consent=False)).status_code == 400
    sid = client.post(endpoint, headers=headers, json=data).json()["session_id"]
    assert client.post(endpoint, headers=headers, json=data).json()["session_id"] == sid
    report = client.get("/report/" + sid, headers=headers).json()
    rec = report["recommendation"]
    assert rec["version"] == 2 and rec["sources"]["Software development"]["url"].startswith("https://www.ignou.ac.in/")
    progress = "/v2/progress/" + sid
    assert client.post(progress, headers=headers, json={"completed": [0]}).status_code == 200
    assert client.get("/report/" + sid, headers=headers).json()["completed"] == [0]
    other = client.post("/auth/signup", json=dict(student, email="second@example.invalid")).json()
    assert client.post(progress, headers={"Authorization": "Bearer " + other["token"]},
                       json={"completed": []}).status_code == 404
    chat = dict(session_id=sid, message="Why did it fit?")
    assert "/9" in client.post("/mentor/chat", headers=headers, json=chat).json()["response"]
    assert not client.get("/mentor/history", headers=headers).json()["history"]
    client.post("/mentor/chat", headers=headers, json=dict(chat, remember=True))
    assert len(client.get("/mentor/history", headers=headers).json()["history"]) == 2
    new = dict(data, request_id=str(uuid4()), stream="Commerce without Maths")
    assert client.post(endpoint, headers=headers, json=new).status_code == 200
    delete = "/v2/reports/" + sid
    assert client.delete(delete, headers={"Authorization": "Bearer " + other["token"]}).status_code == 404
    assert client.delete(delete, headers=headers).status_code == 200
    assert client.get("/report/" + sid, headers=headers).status_code == 404
    assert not client.get("/mentor/history", headers=headers).json()["history"]
    assert client.post(progress, headers=headers, json={"completed": []}).status_code == 404


def test_backup_restore_does_not_overwrite(tmp_path):
    from snapshot import copy_database

    # This utility needs three distinct disposable files. The API harness allows one.
    original = tmp_path / "source.db"
    with closing(sqlite3.connect(original)) as db, db:
        db.executescript("""
            CREATE TABLE users(id INTEGER PRIMARY KEY);
            CREATE TABLE auth_sessions(user_id INTEGER);
            CREATE TABLE account_links(user_id INTEGER);
            CREATE TABLE guardian_grants(user_id INTEGER, notice TEXT);
            INSERT INTO guardian_grants VALUES (1, 'guardian-v1'), (NULL, 'guardian-v1');
            INSERT INTO users VALUES (1);
            INSERT INTO auth_sessions VALUES (1);
            INSERT INTO account_links VALUES (1);
        """)
    backup = original.with_name("test.backup")
    restored = original.with_name("restored.db")
    copy_database(original, backup)
    with pytest.raises(FileExistsError):
        copy_database(original, backup)
    copy_database(backup, restored, restore=True)
    with closing(sqlite3.connect(restored)) as db:
        assert db.execute("SELECT count(*) FROM users").fetchone()[0] == 1
        assert db.execute("SELECT count(*) FROM auth_sessions").fetchone()[0] == 0
        assert db.execute("SELECT count(*) FROM account_links").fetchone()[0] == 0
        assert db.execute("SELECT * FROM guardian_grants").fetchall() == [(1, 'restore-review-required')]
    with closing(sqlite3.connect(original)) as db:
        assert db.execute("SELECT count(*) FROM auth_sessions").fetchone()[0] == 1


def test_scenario_is_private_and_does_not_round_up(client, registered_student):
    payload = dict(budget=120000, annual_inr=dict(tuition=110000, other=15000, confirmed=0, pending=5000),
                   marks=74.99, requirements=dict(minimum_percent=75, required_subject="Physics", subject_completed=True))
    path = "/v2/scenario"
    assert client.post(path, json=payload).status_code == 401
    headers = {"Authorization": "Bearer " + registered_student["token"]}
    result = client.post(path, headers=headers, json=payload).json()
    assert result["gap"] == 5000 and result["eligibility"] == "ineligible"
    payload["annual_inr"]["tuition"] = -1
    assert client.post(path, headers=headers, json=payload).status_code == 422
