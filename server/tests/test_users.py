from datetime import datetime, timezone

from app.models.user import User
from datetime import datetime, timedelta, timezone

import pytest
from fastapi import HTTPException

from app.controllers.users import update_user_controller
from app.models.user_session import UserSession
from app.schemas.user import UserUpdate

from app.controllers.users import delete_user_controller

PASSWORD = "password123"


def register_user(client, email):
    response = client.post(
        "/api/auth/register",
        json={
            "first_name": "Test",
            "last_name": "User",
            "email": email,
            "password": PASSWORD,
        },
    )
    assert response.status_code == 201
    return response.json()


def login_user(client, email):
    response = client.post(
        "/api/auth/login",
        json={
            "email": email,
            "password": PASSWORD,
        },
    )
    assert response.status_code == 200


def create_user(
    db_session,
    email,
    role="operator",
    is_active=True,
    deleted_at=None,
):
    user = User(
        first_name="Test",
        last_name="User",
        email=email,
        password_hash="test-hash",
        role=role,
        is_active=is_active,
        deleted_at=deleted_at,
    )

    db_session.add(user)
    db_session.commit()
    db_session.refresh(user)

    return user


def test_users_list_requires_login(client):
    response = client.get("/api/users")

    assert response.status_code == 401


def test_users_list_rejects_operator(client, db_session):
    register_user(client, "operator@example.com")

    user = db_session.query(User).filter(
        User.email == "operator@example.com"
    ).one()

    user.role = "operator"
    db_session.commit()

    login_user(client, "operator@example.com")

    response = client.get("/api/users")

    assert response.status_code == 403


def test_admin_can_list_users_without_password_hash(client):
    register_user(client, "admin@example.com")
    login_user(client, "admin@example.com")

    response = client.get("/api/users")

    assert response.status_code == 200

    body = response.json()

    assert body["total"] == 1
    assert body["page"] == 1
    assert body["page_size"] == 20

    user = body["items"][0]

    assert user["email"] == "admin@example.com"
    assert "password_hash" not in user


def test_users_list_excludes_deleted_users(client, db_session):
    register_user(client, "admin@example.com")

    create_user(
        db_session,
        "deleted@example.com",
        deleted_at=datetime.now(timezone.utc),
    )

    login_user(client, "admin@example.com")

    response = client.get("/api/users")

    assert response.status_code == 200

    emails = [
        user["email"]
        for user in response.json()["items"]
    ]

    assert "admin@example.com" in emails
    assert "deleted@example.com" not in emails


def test_users_list_filters_by_role_and_active_status(
    client,
    db_session,
):
    register_user(client, "admin@example.com")

    create_user(
        db_session,
        "active@example.com",
        role="operator",
        is_active=True,
    )

    create_user(
        db_session,
        "inactive@example.com",
        role="operator",
        is_active=False,
    )

    login_user(client, "admin@example.com")

    response = client.get(
        "/api/users",
        params={
            "role": "operator",
            "is_active": True,
        },
    )

    assert response.status_code == 200

    body = response.json()

    assert body["total"] == 1
    assert body["items"][0]["email"] == "active@example.com"


def test_users_list_supports_pagination(client, db_session):
    register_user(client, "admin@example.com")

    for number in range(3):
        create_user(
            db_session,
            f"operator{number}@example.com",
        )

    login_user(client, "admin@example.com")

    page_one = client.get(
        "/api/users",
        params={"page": 1, "page_size": 2},
    )

    page_two = client.get(
        "/api/users",
        params={"page": 2, "page_size": 2},
    )

    assert page_one.status_code == 200
    assert page_two.status_code == 200

    first = page_one.json()
    second = page_two.json()

    assert first["total"] == 4
    assert len(first["items"]) == 2
    assert len(second["items"]) == 2

    first_ids = {user["id"] for user in first["items"]}
    second_ids = {user["id"] for user in second["items"]}

    assert first_ids.isdisjoint(second_ids)


def test_users_list_rejects_invalid_role(client):
    register_user(client, "admin@example.com")
    login_user(client, "admin@example.com")

    response = client.get(
        "/api/users",
        params={"role": "superadmin"},
    )

    assert response.status_code == 422

def test_admin_can_update_user_role(client, db_session):
    register_user(client, "admin@example.com")

    target = create_user(
        db_session,
        "target@example.com",
        role="operator",
    )

    login_user(client, "admin@example.com")

    response = client.patch(
        f"/api/users/{target.id}",
        json={"role": "admin"},
    )

    assert response.status_code == 200
    assert response.json()["role"] == "admin"


def test_admin_can_deactivate_user_and_revoke_session(
    client, db_session
):
    register_user(client, "admin@example.com")

    target = create_user(
        db_session,
        "target@example.com",
    )

    session = UserSession(
        user_id=target.id,
        token_hash="a" * 64,
        expires_at=datetime.now(timezone.utc) + timedelta(hours=1),
    )

    db_session.add(session)
    db_session.commit()

    login_user(client, "admin@example.com")

    response = client.patch(
        f"/api/users/{target.id}",
        json={"is_active": False},
    )

    assert response.status_code == 200
    assert response.json()["is_active"] is False

    db_session.refresh(session)
    assert session.revoked_at is not None


def test_admin_cannot_change_own_role_or_active_status(client):
    admin = register_user(client, "admin@example.com")
    login_user(client, "admin@example.com")

    role_response = client.patch(
        f"/api/users/{admin['id']}",
        json={"role": "operator"},
    )

    active_response = client.patch(
        f"/api/users/{admin['id']}",
        json={"is_active": False},
    )

    assert role_response.status_code == 409
    assert active_response.status_code == 409


def test_operator_cannot_update_users(client, db_session):
    register_user(client, "operator@example.com")

    operator = db_session.query(User).filter(
        User.email == "operator@example.com"
    ).one()

    operator.role = "operator"
    db_session.commit()

    target = create_user(db_session, "target@example.com")

    login_user(client, "operator@example.com")

    response = client.patch(
        f"/api/users/{target.id}",
        json={"is_active": False},
    )

    assert response.status_code == 403


def test_update_user_rejects_deleted_user(client, db_session):
    register_user(client, "admin@example.com")

    target = create_user(
        db_session,
        "deleted@example.com",
        deleted_at=datetime.now(timezone.utc),
    )

    login_user(client, "admin@example.com")

    response = client.patch(
        f"/api/users/{target.id}",
        json={"role": "operator"},
    )

    assert response.status_code == 404


def test_last_active_admin_protection(db_session):
    admin = create_user(
        db_session,
        "last-admin@example.com",
        role="admin",
    )

    operator = create_user(
        db_session,
        "operator@example.com",
        role="operator",
    )

    with pytest.raises(HTTPException) as error:
        update_user_controller(
            db=db_session,
            user_id=admin.id,
            user_data=UserUpdate(role="operator"),
            current_user=operator,
        )

    assert error.value.status_code == 409


def test_update_user_requires_login(client, db_session):
    target = create_user(db_session, "target@example.com")

    response = client.patch(
        f"/api/users/{target.id}",
        json={"is_active": False},
    )

    assert response.status_code == 401

def test_admin_can_soft_delete_user_and_revoke_session(
    client, db_session
):
    register_user(client, "admin@example.com")

    target = create_user(
        db_session,
        "target@example.com",
        role="operator",
    )

    session = UserSession(
        user_id=target.id,
        token_hash="b" * 64,
        expires_at=datetime.now(timezone.utc) + timedelta(hours=1),
    )
    db_session.add(session)
    db_session.commit()

    login_user(client, "admin@example.com")

    response = client.delete(f"/api/users/{target.id}")

    assert response.status_code == 200
    assert response.json()["message"] == "User deleted successfully."

    db_session.refresh(target)
    db_session.refresh(session)

    assert target.deleted_at is not None
    assert session.revoked_at is not None


def test_admin_cannot_delete_own_account(client):
    admin = register_user(client, "admin@example.com")
    login_user(client, "admin@example.com")

    response = client.delete(f"/api/users/{admin['id']}")

    assert response.status_code == 409


def test_operator_cannot_delete_users(client, db_session):
    register_user(client, "operator@example.com")

    operator = db_session.query(User).filter(
        User.email == "operator@example.com"
    ).one()

    operator.role = "operator"
    db_session.commit()

    target = create_user(db_session, "target@example.com")

    login_user(client, "operator@example.com")

    response = client.delete(f"/api/users/{target.id}")

    assert response.status_code == 403


def test_delete_rejects_already_deleted_user(client, db_session):
    register_user(client, "admin@example.com")

    target = create_user(
        db_session,
        "deleted@example.com",
        deleted_at=datetime.now(timezone.utc),
    )

    login_user(client, "admin@example.com")

    response = client.delete(f"/api/users/{target.id}")

    assert response.status_code == 404


def test_deleted_user_email_remains_reserved(client, db_session):
    register_user(client, "admin@example.com")

    target = create_user(
        db_session,
        "target@example.com",
    )

    login_user(client, "admin@example.com")

    response = client.delete(f"/api/users/{target.id}")
    assert response.status_code == 200

    registration = client.post(
        "/api/auth/register",
        json={
            "first_name": "Another",
            "last_name": "User",
            "email": "target@example.com",
            "password": "password123",
        },
    )

    assert registration.status_code == 409


def test_delete_last_active_admin_is_blocked(db_session):
    admin = create_user(
        db_session,
        "lastadmin@example.com",
        role="admin",
    )

    operator = create_user(
        db_session,
        "operator@example.com",
        role="operator",
    )

    with pytest.raises(HTTPException) as error:
        delete_user_controller(
            db=db_session,
            user_id=admin.id,
            current_user=operator,
        )

    assert error.value.status_code == 409

    db_session.refresh(admin)
    assert admin.deleted_at is None