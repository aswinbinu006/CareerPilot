"""Shared fixtures for both top-level scripts and tests/."""
import pytest

from tests.isolation import isolated_backend


@pytest.fixture
def backend_context():
    with isolated_backend() as settings:
        yield settings


@pytest.fixture
def app(backend_context):
    from main import app
    return app


@pytest.fixture
def client(app):
    from fastapi.testclient import TestClient
    with TestClient(app) as http:
        yield http


@pytest.fixture
def student():
    return dict(email="student@example.invalid", name="Synthetic Student", password="Demo-Credential-123",
                adult_account=True)


@pytest.fixture
def registered_student(client, student):
    response = client.post("/auth/signup", json=student)
    assert response.status_code == 200
    return response.json()


def pytest_collection_modifyitems(items):
    for item in items:
        if item.path.name == "test_isolation.py":
            item.add_marker(pytest.mark.isolation)
            item.add_marker(pytest.mark.offline)
