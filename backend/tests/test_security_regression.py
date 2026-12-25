"""Offline regression contracts for previously documented V1 defects."""
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime
from threading import Barrier
from uuid import UUID
from types import SimpleNamespace
from unittest.mock import Mock

import pytest

pytestmark = [pytest.mark.security, pytest.mark.offline]
PROFILE = dict(name="Sample", stream="PCM", marks="85%", favorite_subjects="Math",
               interests="Computing", career_goals="Engineering", budget="100000",
               preferred_location="Kerala")
SESSION = "fixture-session"
PRIVATE = "fixture-owner-only"


class PolicyFailure(AssertionError):
    """Only known policy failures are expected. Setup and other errors must fail."""


def pending(reason):
    return pytest.mark.xfail(strict=True, raises=PolicyFailure, reason=reason)


def test_academic_profile(client, accounts):
    owner, other = accounts
    path = "/auth/profile"
    data = dict(board="cbse", stream="pcm", marks=88.5)
    assert client.get(path).status_code == 401
    assert client.post(path, json=data).status_code == 401
    assert client.get(path, headers=owner).json()["academic"] is None
    for marks in (0, 100, 88.5):
        payload = dict(data, marks=marks)
        saved = client.post(path, headers=owner, json=payload)
        assert saved.json() == {"academic": payload}
        assert "no-store" in saved.headers["cache-control"]
    assert client.get(path, headers=other).json()["academic"] is None
    for invalid in (dict(user_id=1), dict(email="other@example.invalid"), dict(board="bad"),
                    dict(stream="bad"), dict(marks=-1), dict(marks=101), dict(marks=True)):
        assert client.post(path, headers=other, json={**data, **invalid}).status_code == 422
    assert client.post(path, headers=other, json=dict(data, marks=70)).status_code == 200
    result = client.get(path, headers=owner)
    assert "no-store" in result.headers["cache-control"]
    assert set(result.json()) == {"name", "email", "academic"}
    assert result.json()["academic"] == data


def test_private_export(client, accounts):
    owner, other = accounts
    assert client.get("/auth/export").status_code == 401
    academic = dict(board="state", stream="arts", marks=72)
    client.post("/auth/profile", headers=owner, json=academic)
    response = client.get("/auth/export", headers=owner)
    assert "no-store" in response.headers["cache-control"]
    assert "attachment" in response.headers["content-disposition"]
    result = response.json()
    assert result["profile"]["academic"] == academic
    assert result["reports"][0]["report_markdown"] == PRIVATE
    assert result["mentor_history"][0]["content"] == PRIVATE
    for key in ("password", "token", "state_json", "session_id", "user_id", "jti"):
        assert key not in response.text
    empty = client.get("/auth/export?email=student@example.invalid", headers=other).json()
    assert empty["reports"] == empty["mentor_history"] == []
    assert empty["profile"]["academic"] is None


def test_unattributed_data_stays_isolated_after_deletion(client, accounts, student):
    import main
    from contextlib import closing
    owner, _ = accounts
    main.global_db.save_session("unattributed", {"profile": {**PROFILE, "user_email": student["email"]}})
    main.global_db.save_mentor_message("unattributed", student["email"], "user", "historical message")
    assert "historical message" not in client.get("/mentor/history", headers=owner).text
    data = dict(password=student["password"], confirmation="DELETE")
    assert client.post("/auth/delete", headers=owner, json=data).status_code == 200
    with closing(main.global_db._get_connection()) as conn:
        for table in ("career_sessions", "mentor_messages"):
            assert conn.execute(f"SELECT 1 FROM {table} WHERE session_id='unattributed'").fetchone()


def test_delete_account(client, accounts, student, registered_student):
    import main
    from contextlib import closing

    owner, other = accounts
    uid = registered_student["user"]["id"]
    data = dict(password=student["password"], confirmation="DELETE")
    path = "/auth/delete"
    second = auth(client.post("/auth/login", json={"email": student["email"],
                                                  "password": student["password"]}).json())
    assert client.post(path, json=data).status_code == 401
    assert client.post(path, headers=owner, json=dict(data, confirmation="")).status_code == 422
    assert client.post(path, headers=owner, json=dict(data, password="wrong")).status_code == 403
    assert client.post(path, headers=owner, json=dict(data, user_id=2)).status_code == 422
    with main.authenticated_work(client.get("/auth/validate", headers=other).json()["user"]["id"]):
        main.global_db.save_mentor_message("", "other@example.invalid", "user", "keep")
    client.post("/auth/profile", headers=owner, json=dict(board="state", stream="arts", marks=90))
    with closing(main.global_db._get_connection()) as conn:
        conn.execute("INSERT INTO interaction_traces(session_id) VALUES (?)", (SESSION,))
        conn.execute("CREATE TRIGGER fail BEFORE DELETE ON users BEGIN SELECT RAISE(ABORT,'fail'); END")
        conn.commit()
        assert client.post(path, headers=owner, json=data).status_code == 500
        assert PRIVATE in client.get("/auth/export", headers=owner).text
        assert conn.execute("SELECT count(*) FROM interaction_traces").fetchone()[0] == 1
        conn.execute("DROP TRIGGER fail")
        assert client.post(path, headers=owner, json=data).json() == {"status": "deleted"}
        for table in ("career_sessions", "academic_profiles", "interaction_traces"):
            assert conn.execute(f"SELECT count(*) FROM {table}").fetchone()[0] == 0
        assert not conn.execute("SELECT 1 FROM auth_sessions WHERE user_id=?", (uid,)).fetchone()
    for headers in (owner, second):
        assert client.get("/auth/export", headers=headers).status_code == 401
    assert client.get("/auth/export", headers=other).json()["mentor_history"][0]["content"] == "keep"
    new = auth(client.post("/auth/signup", json=student).json())
    assert client.get("/auth/export", headers=new).json()["mentor_history"] == []
    with main.authenticated_work(uid), pytest.raises(main.SessionOwnerConflict):
        main.global_db.save_mentor_message("", student["email"], "user", "late")


def test_change_password(client, registered_student, student):
    owner = auth(registered_student)
    credentials = dict(email=student["email"], password=student["password"])
    second = auth(client.post("/auth/login", json=credentials).json())
    change = dict(password=student["password"], new_password="New synthetic password 231")
    path = "/auth/password"
    assert client.post(path, headers=owner, json=dict(change, password="wrong")).status_code == 403
    assert client.post(path, headers=owner, json=dict(change, new_password="weak")).status_code == 422
    assert client.post(path, headers=owner, json=change).json() == {"status": "password_changed"}
    for headers in (owner, second):
        assert client.get("/auth/profile", headers=headers).status_code == 401
    assert client.post("/auth/login", json=credentials).status_code == 401
    credentials["password"] = change["new_password"]
    assert client.post("/auth/login", json=credentials).status_code == 200


def auth(account):
    return {"Authorization": "Bearer " + account["token"]}


@pytest.fixture
def accounts(client, registered_student, student):
    import main

    other = client.post("/auth/signup", json={**student, "email": "other@example.invalid"})
    assert other.status_code == 200
    owner = student["email"]
    main.global_db.save_session(SESSION, {
        "profile": {**PROFILE, "user_email": owner, "user_id": registered_student["user"]["id"]},
        "recommendation": {"recommended_degree": PRIVATE},
        "report": PRIVATE,
    })
    with main.authenticated_work(registered_student["user"]["id"]):
        main.global_db.save_mentor_message(SESSION, owner, "user", PRIVATE)
    return auth(registered_student), auth(other.json())


@pytest.mark.parametrize("route", ["/report", f"/report/{SESSION}", f"/report?session_id={SESSION}"])
def test_anonymous_report(client, route):
    response = client.get(route)
    assert response.status_code == 401


@pytest.mark.parametrize("route", ["/report", f"/report/{SESSION}", f"/report?session_id={SESSION}",
                                   f"/report/{SESSION}?format=markdown",
                                   f"/report/{SESSION}?format=raw", f"/report?session_id={SESSION}&format=text",
                                   f"/mentor/starters?session_id={SESSION}"])
def test_private_reads(client, accounts, route):
    owner, other = accounts
    own = client.get(route, headers=owner)
    assert own.status_code == 200 and PRIVATE in own.text
    if route.startswith("/report"):
        assert "no-store" in own.headers["cache-control"]
        if "format=" in route:
            assert own.text == PRIVATE
    result = client.get(route, headers=other)
    if PRIVATE in result.text:
        raise PolicyFailure("Another account received the private fixture")
    assert result.status_code in (403, 404) or (route == "/report" and result.status_code == 200)


def test_report_scope(client, accounts):
    import main

    owner, other = accounts
    assert client.get("/report", headers=other).json()["recent_sessions"] == []
    assert client.get("/report?user_email=student@example.invalid", headers=other).status_code == 403
    assert client.get("/report?user_email=student@example.invalid", headers=owner).status_code == 200
    for key, profile in [("unowned", PROFILE), ("conflict", {**PROFILE,
                         "user_email": "student@example.invalid", "user_id": 999})]:
        main.global_db.save_session(key, {"profile": profile, "report": PRIVATE})
        denied = client.get(f"/report/{key}", headers=owner)
        assert denied.status_code == 404
        assert denied.json() == client.get("/report/missing", headers=owner).json()
    reports = client.get("/report", headers=owner).json()["recent_sessions"]
    assert [row["session_id"] for row in reports] == [SESSION]
    main.global_db.save_session("legacy", {"profile": {**PROFILE, "user_email": "student@example.invalid"}})
    assert client.get("/report/legacy", headers=owner).status_code == 404
    assert client.get("/report/legacy", headers=other).status_code == 404


def test_private_chat(client, accounts, monkeypatch):
    import main

    generate = Mock()
    monkeypatch.setattr(main.global_llm, "complete_chat", generate)
    _, other = accounts
    result = client.post("/mentor/chat", headers=other, json={"session_id": SESSION, "message": "Hello"})
    assert result.status_code == 404 and PRIVATE not in result.text
    generate.assert_not_called()
    assert client.get("/mentor/history", headers=other).json()["history"] == []


def test_mentor_implicit_session_is_owned(client, accounts):
    owner, other = accounts
    assert PRIVATE in client.get("/mentor/starters", headers=owner).text
    assert PRIVATE not in client.get("/mentor/starters", headers=other).text
    result = client.post("/mentor/chat", headers=other, json={"message": "Hello"})
    assert result.json()["has_assessment"] is False
    assert PRIVATE not in result.text
    result = client.post("/mentor/chat", headers=owner, json={"message": "Hello"})
    assert result.json()["session_id"] == SESSION


def test_invalid_session_never_falls_back(client, accounts):
    owner, _ = accounts
    for key in ("missing", ""):
        starters = client.get("/mentor/starters", headers=owner, params={"session_id": key})
        chat = client.post("/mentor/chat", headers=owner, json={"message": "Hi", "session_id": key})
        assert starters.status_code == chat.status_code == 404
        assert PRIVATE not in starters.text + chat.text


def test_history_separates_same_owner_sessions(client, accounts):
    import main

    owner, _ = accounts
    with main.authenticated_work(client.get("/auth/validate", headers=owner).json()["user"]["id"]):
        main.global_db.save_mentor_message("second", "student@example.invalid", "user", "different-topic")
    result = client.get("/mentor/history", headers=owner, params={"session_id": SESSION})
    assert [row["content"] for row in result.json()["history"]] == [PRIVATE]


def test_history_read_and_clear_isolation(client, accounts):
    owner, other = accounts
    route = f"/mentor/history?session_id={SESSION}"
    assert PRIVATE in client.get(route, headers=owner).text
    result = client.get(route, headers=other)
    assert result.status_code in (200, 403, 404) and PRIVATE not in result.text
    assert client.delete(route, headers=other).status_code in (200, 403, 404)
    assert PRIVATE in client.get(route, headers=owner).text
    assert client.delete(route, headers=owner).status_code == 200
    result = client.get(route, headers=owner)
    assert result.status_code == 200 and result.json()["history"] == []


@pytest.mark.parametrize("method,route,body", [
    ("POST", "/assessment", PROFILE), ("POST", "/mentor/chat", {"message": "Hello"}),
    ("GET", "/mentor/history", None), ("DELETE", "/mentor/history", None),
    ("GET", "/mentor/starters", None),
])
def test_auth_required(client, method, route, body):
    assert client.request(method, route, json=body).status_code == 401


@pytest.mark.parametrize("route,body", [("/assessment", PROFILE), ("/mentor/chat", {"message": "Hello"})])
def test_identity_mismatch(client, registered_student, route, body):
    result = client.post(route, headers=auth(registered_student),
                         json={**body, "user_email": "other@example.invalid"})
    assert result.status_code == 403


def test_sanitized_error(client, registered_student, monkeypatch, caplog):
    import main

    workflow = Mock(side_effect=RuntimeError(PRIVATE))
    monkeypatch.setattr(main, "run_career_guidance", workflow)
    response = client.post("/assessment", headers=auth(registered_student), json=PROFILE)
    workflow.assert_called_once()
    assert response.status_code == 500
    reference = response.json()["error_id"]
    assert UUID(reference).version == 4
    assert reference in caplog.text and reference in response.json()["detail"]
    assert PRIVATE not in response.text + caplog.text


def test_validation_hides_input(client):
    result = client.post("/auth/login", json={"email": PRIVATE, "password": [PRIVATE]})
    assert result.status_code == 422
    assert PRIVATE not in result.text


def test_provider_diagnostics(providers, caplog, capsys):
    providers.query.side_effect = RuntimeError(PRIVATE)
    providers.search.search(PRIVATE)
    providers.create.return_value = providers.completion('{' + PRIVATE)
    with pytest.raises(RuntimeError) as failure:
        providers.llm.complete_json("synthetic", PRIVATE)
    output = capsys.readouterr()
    assert "Live search failed" in caplog.text
    assert PRIVATE not in caplog.text + output.out + output.err + str(failure.value)


def test_access_log_redaction(app):
    import logging

    record = logging.LogRecord("uvicorn.access", logging.INFO, "", 0,
                               "%s %s %s %s %d", (PRIVATE, "GET", "/?token=" + PRIVATE, "1.1", 200), None)
    assert logging.getLogger("uvicorn.access").filter(record)
    assert PRIVATE not in record.getMessage()


def test_distinct_session_ids(backend_context, monkeypatch):
    import careerpilot_agent_library as agents

    clock = Mock()
    clock.now.return_value = datetime(2026, 1, 1)
    monkeypatch.setattr(agents, "datetime", SimpleNamespace(datetime=clock))
    monkeypatch.setattr(agents, "global_graph", SimpleNamespace(invoke=lambda state: state))
    ids = [agents.run_career_guidance({**PROFILE, "user_email": email})["session_id"]
           for email in ("first@example.invalid", "second@example.invalid")]
    assert all(UUID(key).version == 4 for key in ids)
    assert ids[0] != ids[1]


def test_concurrent_assessments(backend_context, monkeypatch):
    import careerpilot_agent_library as agents

    barrier = Barrier(4)

    def persist(state):
        barrier.wait(timeout=10)
        agents.global_db.save_session(state["session_id"], state)
        return state

    monkeypatch.setattr(agents, "global_graph", SimpleNamespace(invoke=persist))
    profiles = [{**PROFILE, "user_email": f"student{i}@example.invalid", "user_id": i}
                for i in range(1, 5)]
    with ThreadPoolExecutor(max_workers=4) as pool:
        keys = [result["session_id"] for result in pool.map(agents.run_career_guidance, profiles)]
    assert len(set(keys)) == len(profiles)
    for key, profile in zip(keys, profiles):
        assert agents.global_db.load_session(key)["state"]["profile"] == profile


def test_conflicting_writers(backend_context):
    import careerpilot_agent_library as agents

    barrier = Barrier(2)

    def save(i):
        profile = {"user_id": i, "user_email": f"user{i}@example.invalid"}
        barrier.wait(timeout=10)
        try:
            agents.global_db.save_session(SESSION, {"profile": profile, "report": str(i)})
        except agents.SessionOwnerConflict:
            return None
        return profile

    with ThreadPoolExecutor(max_workers=2) as pool:
        results = list(pool.map(save, [1, 2]))
    assert results.count(None) == 1
    owner = results[0] or results[1]
    for change in ({"user_id": 99}, {"user_id": None}, {"user_email": "different@example.invalid"}):
        with pytest.raises(agents.SessionOwnerConflict):
            agents.global_db.save_session(SESSION, {"profile": {**owner, **change}})
    stored = agents.global_db.load_session(SESSION)
    assert stored["state"]["profile"] == owner
    assert stored["report_markdown"] == str(owner["user_id"])
