"""Authentication. Covers SRS NFR-8: operator controls need authentication.

Tests tied to an SRS requirement carry its ID in the name (docs/conventions.md).
"""

import uuid
from datetime import datetime, timedelta, timezone

import pytest

from app.core.security import hash_password
from app.models.user import User
from app.models.user_session import UserSession

USER = {
    "first_name": "Test",
    "last_name": "User",
    "email": "Test.User@Example.com",
    "password": "password123",
}


@pytest.fixture()
def account(db_session):
    """The account described by USER, stored the way the API stores it."""
    values = {key: value for key, value in USER.items() if key != "password"}
    user = User(**{**values, "email": USER["email"].lower()}, password_hash=hash_password(USER["password"]))
    db_session.add(user)
    db_session.commit()
    return user


def login(client, email=USER["email"], password=USER["password"]):
    return client.post("/api/auth/login", json={"email": email, "password": password})


def test_nfr8_public_registration_is_closed(client, db_session):
    response = client.post("/api/auth/register", json=USER)

    assert response.status_code == 404
    assert db_session.query(User).count() == 0


def test_nfr8_login_returns_user_and_sets_http_only_cookie(client, account):
    response = login(client)

    assert response.status_code == 200
    body = response.json()
    assert body["message"] == "Login successful."
    assert body["user"]["first_name"] == "Test"
    assert "password_hash" not in body["user"]
    cookie = response.headers["set-cookie"]
    assert "session_token=" in cookie
    assert "HttpOnly" in cookie


def test_nfr8_login_rejects_wrong_password(client, account):
    assert login(client, password="wrong-password").status_code == 401


def test_nfr8_login_rejects_inactive_user(client, account, db_session):
    db_session.query(User).one().is_active = False
    db_session.commit()

    assert login(client).status_code == 403


def test_nfr8_login_rejects_deleted_user(client, account, db_session):
    db_session.query(User).one().deleted_at = datetime.now(timezone.utc)
    db_session.commit()

    assert login(client).status_code == 401


def test_nfr8_me_requires_session(client):
    assert client.get("/api/auth/me").status_code == 401


def test_nfr8_me_returns_logged_in_user(client, account):
    login(client)

    response = client.get("/api/auth/me")

    assert response.status_code == 200
    assert response.json()["email"] == "test.user@example.com"


def test_nfr8_logout_revokes_session(client, account, db_session):
    login(client)

    response = client.post("/api/auth/logout")

    assert response.status_code == 200
    assert client.get("/api/auth/me").status_code == 401
    assert db_session.query(UserSession).one().revoked_at is not None


def test_logout_without_session_still_succeeds(client):
    assert client.post("/api/auth/logout").status_code == 200


def test_nfr8_expired_session_is_rejected(client, account, db_session):
    login(client)
    session = db_session.query(UserSession).one()
    session.expires_at = datetime.now(timezone.utc) - timedelta(minutes=1)
    db_session.commit()

    assert client.get("/api/auth/me").status_code == 401


def test_nfr8_new_login_replaces_previous_session(client, account):
    login(client)
    old_token = client.cookies.get("session_token")

    login(client)
    client.cookies.clear()
    client.cookies.set("session_token", old_token)

    assert client.get("/api/auth/me").status_code == 401
