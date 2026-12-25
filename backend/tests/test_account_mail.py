from contextlib import closing
import sqlite3

import pytest
import account_mail

pytestmark = [pytest.mark.offline, pytest.mark.security]


@pytest.fixture
def mailbox(monkeypatch):
    messages = []
    monkeypatch.setattr(account_mail, "enabled", lambda: True)
    monkeypatch.setattr(account_mail, "deliver", lambda *args: messages.append(args))
    return messages


def test_disabled(client):
    assert client.post("/auth/reset/request", json={"email": "a@example.invalid"}).status_code == 503


def test_mail_lifecycle(client, student, registered_student, mailbox):
    auth = {"Authorization": "Bearer " + registered_student["token"]}
    request = "/auth/reset/request"
    confirm = "/auth/reset/confirm"
    assert client.post("/auth/verify/request").status_code == 401
    assert client.post("/auth/verify/request", headers=auth).status_code == 202
    verify = mailbox.pop()[2]
    password = "Different test password 123"
    assert client.post(confirm, json=dict(token=verify, new_password=password)).status_code == 400
    assert client.post("/auth/verify/confirm", json={"token": verify}).status_code == 200
    assert client.get("/auth/verification", headers=auth).json()["verified"]
    address = {"email": student["email"]}
    unknown = client.post(request, json={"email": "missing@example.invalid"})
    valid = client.post(request, json=address)
    assert valid.status_code == unknown.status_code == 202
    assert valid.json() == unknown.json() and len(mailbox) == 1
    first = mailbox.pop()[2]
    client.post(request, json=address)
    assert client.post(confirm, json=dict(token=first, new_password=password)).status_code == 400
    data = dict(token=mailbox.pop()[2], new_password=password)
    assert client.post(confirm, json=data).status_code == 200
    assert client.post(confirm, json=data).status_code == 400
    assert client.get("/auth/profile", headers=auth).status_code == 401
    assert client.post("/auth/login", json=dict(**address, password=password)).status_code == 200


def test_mail_expiry_and_throttle(client, student, registered_student, backend_context, mailbox):
    for _ in range(5):
        client.post("/auth/reset/request", json={"email": student["email"]})
    assert len(mailbox) == 3
    token = mailbox[-1][2]
    with closing(sqlite3.connect(backend_context.database_path())) as db, db:
        assert db.execute("SELECT digest FROM account_links").fetchone()[0] != token
        db.execute("UPDATE account_links SET expires=0")
    assert client.post("/auth/reset/confirm", json=dict(token=token, new_password="New password 1234")).status_code == 400
