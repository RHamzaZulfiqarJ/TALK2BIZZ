"""Authentication. Covers SRS NFR-8: operator controls need authentication.

Tests tied to an SRS requirement carry its ID in the name (docs/conventions.md).
"""

import uuid
from datetime import datetime, timedelta, timezone

from app.models.user import User
from app.models.user_session import UserSession

USER = {
    "first_name": "Test",
    "last_name": "User",
    "email": "Test.User@Example.com",
    "password": "password123",
}


def register(client, **overrides):
    return client.post("/api/auth/register", json={**USER, **overrides})


def login(client, email=USER["email"], password=USER["password"]):
    return client.post("/api/auth/login", json={"email": email, "password": password})


def test_register_returns_public_fields_only(client):
    response = register(client)

    assert response.status_code == 201
    body = response.json()
    assert uuid.UUID(body["id"])
    assert body["email"] == "test.user@example.com"
    assert body["role"] == "admin"
    assert "password" not in body
    assert "password_hash" not in body


def test_register_rejects_duplicate_email(client):
    register(client)

    response = register(client, email="TEST.user@example.com")

    assert response.status_code == 409


def test_register_validates_input(client):
    response = register(client, email="not-an-email", password="short")

    assert response.status_code == 422
    fields = {issue["loc"][-1] for issue in response.json()["detail"]}
    assert {"email", "password"} <= fields


def test_register_stores_password_as_hash(client, db_session):
    register(client)

    user = db_session.query(User).one()

    assert user.password_hash != USER["password"]
    assert user.password_hash.startswith("$argon2")


def test_nfr8_login_returns_user_and_sets_http_only_cookie(client):
    register(client)

    response = login(client)

    assert response.status_code == 200
    body = response.json()
    assert body["message"] == "Login successful."
    assert body["user"]["first_name"] == "Test"
    assert "password_hash" not in body["user"]
    cookie = response.headers["set-cookie"]
    assert "session_token=" in cookie
    assert "HttpOnly" in cookie


def test_nfr8_login_rejects_wrong_password(client):
    register(client)

    assert login(client, password="wrong-password").status_code == 401


def test_nfr8_login_rejects_inactive_user(client, db_session):
    register(client)
    db_session.query(User).one().is_active = False
    db_session.commit()

    assert login(client).status_code == 403


def test_nfr8_login_rejects_deleted_user(client, db_session):
    register(client)
    db_session.query(User).one().deleted_at = datetime.now(timezone.utc)
    db_session.commit()

    assert login(client).status_code == 401


def test_nfr8_me_requires_session(client):
    assert client.get("/api/auth/me").status_code == 401


def test_nfr8_me_returns_logged_in_user(client):
    register(client)
    login(client)

    response = client.get("/api/auth/me")

    assert response.status_code == 200
    assert response.json()["email"] == "test.user@example.com"


def test_nfr8_logout_revokes_session(client, db_session):
    register(client)
    login(client)

    response = client.post("/api/auth/logout")

    assert response.status_code == 200
    assert client.get("/api/auth/me").status_code == 401
    assert db_session.query(UserSession).one().revoked_at is not None


def test_logout_without_session_still_succeeds(client):
    assert client.post("/api/auth/logout").status_code == 200


def test_nfr8_expired_session_is_rejected(client, db_session):
    register(client)
    login(client)
    session = db_session.query(UserSession).one()
    session.expires_at = datetime.now(timezone.utc) - timedelta(minutes=1)
    db_session.commit()

    assert client.get("/api/auth/me").status_code == 401


def test_nfr8_new_login_replaces_previous_session(client):
    register(client)
    login(client)
    old_token = client.cookies.get("session_token")

    login(client)
    client.cookies.clear()
    client.cookies.set("session_token", old_token)

    assert client.get("/api/auth/me").status_code == 401
