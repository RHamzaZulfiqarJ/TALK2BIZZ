"""M2 Users: user management for admins (docs/modules.md, M2.1-M2.3)."""

from datetime import datetime, timedelta, timezone
from typing import get_args

from app.core.security import hash_password
from app.models.user import User
from app.models.values import USER_ROLES
from app.schemas.user import UserRole

PASSWORD = "password123"
T0 = datetime(2026, 12, 1, tzinfo=timezone.utc)


def add_user(db, email, *, role="operator", is_active=True, deleted=False, minutes=0):
    user = User(
        first_name="Test", last_name="User", email=email, password_hash=hash_password(PASSWORD),
        role=role, is_active=is_active, created_at=T0 + timedelta(minutes=minutes),
        deleted_at=T0 if deleted else None,
    )
    db.add(user)
    db.commit()
    return user


def sign_in(client, email):
    response = client.post("/api/auth/login", json={"email": email, "password": PASSWORD})
    assert response.status_code == 200, response.text


def emails(response):
    return [user["email"] for user in response.json()["items"]]


def test_user_role_type_matches_allowed_values():
    assert get_args(UserRole) == USER_ROLES


# ---------- M2.1 list users ----------

def test_list_users_requires_sign_in(client):
    assert client.get("/api/users").status_code == 401


def test_list_users_refuses_operators(client, db_session):
    add_user(db_session, "op@example.com", role="operator")
    sign_in(client, "op@example.com")

    assert client.get("/api/users").status_code == 403


def test_admin_lists_users_without_secrets(client, db_session):
    add_user(db_session, "admin@example.com", role="admin")
    add_user(db_session, "op@example.com", minutes=1)
    sign_in(client, "admin@example.com")

    response = client.get("/api/users")

    assert response.status_code == 200
    body = response.json()
    assert body["total"] == 2 and body["page"] == 1
    assert emails(response) == ["admin@example.com", "op@example.com"]
    assert "password_hash" not in body["items"][0]


def test_removed_users_are_not_listed(client, db_session):
    add_user(db_session, "admin@example.com", role="admin")
    add_user(db_session, "gone@example.com", deleted=True, minutes=1)
    sign_in(client, "admin@example.com")

    response = client.get("/api/users")

    assert emails(response) == ["admin@example.com"]
    assert response.json()["total"] == 1


def test_filter_by_role(client, db_session):
    add_user(db_session, "admin@example.com", role="admin")
    add_user(db_session, "op1@example.com", minutes=1)
    add_user(db_session, "op2@example.com", minutes=2)
    sign_in(client, "admin@example.com")

    assert emails(client.get("/api/users", params={"role": "operator"})) == ["op1@example.com", "op2@example.com"]
    assert emails(client.get("/api/users", params={"role": "admin"})) == ["admin@example.com"]


def test_filter_by_active_state(client, db_session):
    add_user(db_session, "admin@example.com", role="admin")
    add_user(db_session, "paused@example.com", is_active=False, minutes=1)
    sign_in(client, "admin@example.com")

    assert emails(client.get("/api/users", params={"is_active": "false"})) == ["paused@example.com"]
    assert emails(client.get("/api/users", params={"is_active": "true"})) == ["admin@example.com"]


def test_unknown_role_filter_is_rejected(client, db_session):
    add_user(db_session, "admin@example.com", role="admin")
    sign_in(client, "admin@example.com")

    response = client.get("/api/users", params={"role": "owner"})

    assert response.status_code == 422
    assert response.json()["detail"][0]["loc"][-1] == "role"


def test_users_are_paged_oldest_first(client, db_session):
    add_user(db_session, "admin@example.com", role="admin")
    for i in range(1, 5):
        add_user(db_session, f"op{i}@example.com", minutes=i)
    sign_in(client, "admin@example.com")

    page_2 = client.get("/api/users", params={"page": 2, "page_size": 2}).json()

    assert page_2["total"] == 5
    assert [user["email"] for user in page_2["items"]] == ["op2@example.com", "op3@example.com"]
