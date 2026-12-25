"""Independent JWT scenarios using disposable identities and in-process HTTP."""
import datetime

import jwt
import pytest

pytestmark = [pytest.mark.offline, pytest.mark.security]


def test_signup(registered_student):
    assert len(registered_student["token"].split(".")) == 3


@pytest.mark.parametrize("valid", [True, False], ids=["correct", "incorrect"])
def test_login(client, student, registered_student, valid):
    response = client.post("/auth/login", json={
        "email": student["email"],
        "password": student["password"] if valid else "incorrect-password",
    })
    assert response.status_code == (200 if valid else 401)
    if valid:
        assert len(response.json()["token"].split(".")) == 3


@pytest.mark.parametrize("case", ["valid", "tampered", "expired", "mismatched"])
def test_validate(client, student, registered_student, backend_context, case):
    email = student["email"]
    token = registered_student["token"]
    if case == "tampered":
        payload, signature = token.rsplit(".", 1)
        token = payload + "." + ("A" if signature[0] != "A" else "B") + signature[1:]
    elif case == "expired":
        claims = jwt.decode(token, backend_context.signing_key, algorithms=["HS256"], audience="careerpilot-api")
        claims["exp"] = datetime.datetime.now(datetime.timezone.utc) - datetime.timedelta(hours=2)
        token = jwt.encode(claims, backend_context.signing_key, algorithm="HS256")
    elif case == "mismatched":
        email = "another@example.invalid"

    response = client.get("/auth/validate", params={"email": email},
                          headers={"Authorization": f"Bearer {token}"})
    assert response.status_code == (200 if case == "valid" else 401)
    if case == "valid":
        assert response.json()["valid"] is True


def test_header_only_and_required_claims(client, registered_student, backend_context):
    token = registered_student["token"]
    assert client.get("/auth/validate", params={"token": token}).status_code == 401
    key = backend_context.signing_key
    original = jwt.decode(token, key, algorithms=["HS256"], audience="careerpilot-api")
    for field, value in [("exp", None), ("iat", None), ("sub", "999"), ("email", "other@example.invalid"),
                         ("iss", "other"), ("aud", "other")]:
        claims = original.copy()
        if value is None:
            del claims[field]
        else:
            claims[field] = value
        altered = jwt.encode(claims, key, algorithm="HS256")
        for path in ("/auth/validate", "/report"):
            assert client.get(path, headers={"Authorization": "Bearer " + altered}).status_code == 401


def test_password_policy_and_full_length(client, student):
    for weak in ("short", "a" * 20, "ab" * 65):
        assert client.post("/auth/signup", json={**student, "password": weak}).status_code == 400
    credentials = {**student, "password": "ab" * 40}
    assert client.post("/auth/signup", json=credentials).status_code == 200
    assert client.post("/auth/login", json={**credentials, "password": "ab" * 36}).status_code == 401
    assert client.post("/auth/login", json=credentials).status_code == 200


def test_legacy_password_upgrade(client, backend_context, student):
    import sqlite3
    from contextlib import closing
    from passlib.hash import bcrypt
    import main

    with closing(sqlite3.connect(backend_context.database_path())) as db:
        db.execute("INSERT INTO users(name,email,password_hash) VALUES (?,?,?)",
                   (student["name"], student["email"], bcrypt.hash("older-test")))
        db.commit()
        assert client.post("/auth/login", json={**student, "password": "older-test"}).status_code == 200
        stored = db.execute("SELECT password_hash FROM users").fetchone()[0]
        assert main.PASSWORDS.identify(stored) == "bcrypt_sha256"
        assert main.PASSWORDS.verify("older-test", stored)


def test_login_limit_and_recovery(client, student, registered_student, monkeypatch):
    import main
    from types import SimpleNamespace

    now = 100
    monkeypatch.setattr(main, "time", SimpleNamespace(monotonic=lambda: now))
    wrong = {**student, "password": "incorrect"}
    unknown = client.post("/auth/login", json={**wrong, "email": "missing@example.invalid"})
    assert unknown.status_code == 401
    for _ in range(5):
        failure = client.post("/auth/login", json=wrong)
        assert failure.status_code == 401 and failure.json() == unknown.json()
    assert client.post("/auth/login", json=student).status_code == 423
    now += 1801
    assert client.post("/auth/login", json=student).status_code == 200
    assert client.post("/auth/login", json=student).status_code == 200


def test_ip_limits(client, student, monkeypatch):
    import main
    monkeypatch.setattr(main, "SIGNUP_LIMITER", main.RateLimiter(0, 60))
    monkeypatch.setattr(main, "LOGIN_LIMITER", main.RateLimiter(0, 60))
    for path in ("/auth/login", "/auth/signup"):
        assert client.post(path, json=student).status_code == 429


def test_logout_revokes_only_current_session(client, registered_student, student):
    first = {"Authorization": "Bearer " + registered_student["token"]}
    login = client.post("/auth/login", json=student)
    assert "no-store" in login.headers["cache-control"]
    second = {"Authorization": "Bearer " + login.json()["token"]}
    assert first != second
    assert client.post("/auth/logout", headers=first).status_code == 200
    for route in ("/report", "/auth/validate", "/mentor/history"):
        assert client.get(route, headers=first).status_code == 401
    assert client.get("/auth/validate", headers=second).status_code == 200
    assert client.post("/auth/logout").status_code == 401


@pytest.mark.parametrize("active", [False, True])
def test_idle_expiration(client, registered_student, monkeypatch, active):
    import main
    from types import SimpleNamespace

    headers = {"Authorization": "Bearer " + registered_student["token"]}
    now = main.time.time()
    monkeypatch.setattr(main, "time", SimpleNamespace(time=lambda: now))
    now += 3000
    assert client.get("/auth/validate", headers=headers).status_code == 200
    if active:
        assert client.post("/auth/activity", headers=headers).status_code == 204
    now += 601
    assert client.get("/report", headers=headers).status_code == (200 if active else 401)


def test_token_minimization(client, registered_student, backend_context):
    claims = jwt.decode(registered_student["token"], backend_context.signing_key,
                        algorithms=["HS256"], audience="careerpilot-api")
    assert "email" not in claims and "name" not in claims
    assert claims["exp"] - claims["iat"] == 86400
    claims.pop("jti")
    old = jwt.encode(claims, backend_context.signing_key, algorithm="HS256")
    assert client.get("/auth/validate", headers={"Authorization": "Bearer " + old}).status_code == 401
