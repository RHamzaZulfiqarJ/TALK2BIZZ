"""M2 Users: user management for admins (docs/modules.md, M2.1-M2.3, M2.7)."""

import uuid
from typing import get_args

import pytest
from fastapi import HTTPException
from fastapi.testclient import TestClient

from app.controllers.users import remove_user, update_user
from app.main import app as fastapi_app
from app.models.user import User
from app.models.user_session import UserSession
from app.models.values import USER_ROLES
from app.schemas.user import UserRole, UserUpdate
from tests.helpers import PASSWORD, add_user, sign_in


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


# ---------- M2.2 change role and active state (rule R11) ----------

def patch(client, user, **body):
    return client.patch(f"/api/users/{user.id}", json=body)


def test_admin_promotes_an_operator(client, db_session):
    add_user(db_session, "admin@example.com", role="admin")
    op = add_user(db_session, "op@example.com", minutes=1)
    sign_in(client, "admin@example.com")

    response = patch(client, op, role="admin")

    assert response.status_code == 200
    assert response.json()["role"] == "admin"
    db_session.refresh(op)
    assert op.role == "admin"


def test_r11_deactivating_signs_the_user_out(client, db_session):
    add_user(db_session, "admin@example.com", role="admin")
    op = add_user(db_session, "op@example.com", minutes=1)
    with TestClient(fastapi_app, base_url="http://localhost") as op_client:
        sign_in(op_client, "op@example.com")
        assert op_client.get("/api/auth/me").status_code == 200

        sign_in(client, "admin@example.com")
        response = patch(client, op, is_active=False)

        assert response.status_code == 200
        assert response.json()["is_active"] is False
        assert op_client.get("/api/auth/me").status_code == 401
        assert op_client.post("/api/auth/login", json={"email": "op@example.com", "password": PASSWORD}).status_code == 403

        # The old session is ended, not just blocked: reactivating the account
        # must not bring the earlier sign-in back.
        session = db_session.query(UserSession).filter(UserSession.user_id == op.id).one()
        assert session.revoked_at is not None
        assert patch(client, op, is_active=True).status_code == 200
        assert op_client.get("/api/auth/me").status_code == 401


def test_reactivated_user_can_sign_in_again(client, db_session):
    add_user(db_session, "admin@example.com", role="admin")
    op = add_user(db_session, "op@example.com", is_active=False, minutes=1)
    sign_in(client, "admin@example.com")

    assert patch(client, op, is_active=True).json()["is_active"] is True
    client.cookies.clear()
    sign_in(client, "op@example.com")


def test_r11_admin_cannot_change_own_role_or_active_state(client, db_session):
    admin = add_user(db_session, "admin@example.com", role="admin")
    add_user(db_session, "admin2@example.com", role="admin", minutes=1)
    sign_in(client, "admin@example.com")

    for body in ({"role": "operator"}, {"is_active": False}):
        response = patch(client, admin, **body)
        assert response.status_code == 403
        assert response.json() == {"detail": "You cannot change your own role or active state."}
    db_session.refresh(admin)
    assert admin.role == "admin" and admin.is_active


def test_unchanged_values_are_accepted_without_changes(client, db_session):
    admin = add_user(db_session, "admin@example.com", role="admin")
    sign_in(client, "admin@example.com")

    response = patch(client, admin, role="admin", is_active=True)

    assert response.status_code == 200 and response.json()["role"] == "admin"


def test_r11_last_active_admin_cannot_be_demoted_or_deactivated(db_session):
    """Through the API the acting admin is always another active admin, so the rule
    is checked on the controller directly (it also protects future callers)."""
    only_admin = add_user(db_session, "admin@example.com", role="admin")
    actor = add_user(db_session, "op@example.com", minutes=1)

    for changes in (UserUpdate(role="operator"), UserUpdate(is_active=False)):
        with pytest.raises(HTTPException) as error:
            update_user(db_session, actor, only_admin.id, changes)
        assert error.value.status_code == 409
    db_session.refresh(only_admin)
    assert only_admin.role == "admin" and only_admin.is_active


def test_another_admin_can_be_demoted_while_one_remains(client, db_session):
    add_user(db_session, "admin@example.com", role="admin")
    other = add_user(db_session, "admin2@example.com", role="admin", minutes=1)
    sign_in(client, "admin@example.com")

    assert patch(client, other, role="operator").json()["role"] == "operator"


def test_change_user_refuses_operators(client, db_session):
    target = add_user(db_session, "op2@example.com", minutes=1)
    add_user(db_session, "op@example.com", minutes=2)
    sign_in(client, "op@example.com")

    assert patch(client, target, role="admin").status_code == 403


def test_change_user_returns_404_for_unknown_or_removed_users(client, db_session):
    add_user(db_session, "admin@example.com", role="admin")
    gone = add_user(db_session, "gone@example.com", deleted=True, minutes=1)
    sign_in(client, "admin@example.com")

    assert patch(client, gone, role="admin").status_code == 404
    assert client.patch(f"/api/users/{uuid.uuid4()}", json={"role": "admin"}).status_code == 404


def test_change_user_validates_the_body(client, db_session):
    add_user(db_session, "admin@example.com", role="admin")
    op = add_user(db_session, "op@example.com", minutes=1)
    sign_in(client, "admin@example.com")

    assert patch(client, op).status_code == 422                          # nothing to change
    assert patch(client, op, role="owner").status_code == 422            # unknown role
    assert patch(client, op, role=None, is_active=False).status_code == 422
    assert patch(client, op, role="admin", is_active=None).status_code == 422
    assert patch(client, op, email="new@example.com").status_code == 422  # not editable here


# ---------- M2.3 remove a user (rule R11) ----------

def remove(client, user):
    return client.delete(f"/api/users/{user.id}")


def test_r11_removed_user_is_hidden_signed_out_and_cannot_sign_in(client, db_session):
    add_user(db_session, "admin@example.com", role="admin")
    op = add_user(db_session, "op@example.com", minutes=1)
    with TestClient(fastapi_app, base_url="http://localhost") as op_client:
        sign_in(op_client, "op@example.com")
        sign_in(client, "admin@example.com")

        response = remove(client, op)

        assert response.status_code == 204 and response.content == b""
        assert op_client.get("/api/auth/me").status_code == 401
        assert op_client.post("/api/auth/login", json={"email": "op@example.com", "password": PASSWORD}).status_code == 401
    assert emails(client.get("/api/users")) == ["admin@example.com"]
    session = db_session.query(UserSession).filter(UserSession.user_id == op.id).one()
    assert session.revoked_at is not None


def test_removal_keeps_the_record_and_the_email_taken(client, db_session):
    add_user(db_session, "admin@example.com", role="admin")
    op = add_user(db_session, "op@example.com", minutes=1)
    sign_in(client, "admin@example.com")
    remove(client, op)

    db_session.refresh(op)
    assert op.deleted_at is not None  # soft delete: the row is still there
    response = client.post("/api/users", json=new_user(email="OP@example.com"))
    assert response.status_code == 409
    assert response.json()["detail"] == "This email already has an account."


def test_r11_admin_cannot_remove_own_account(client, db_session):
    admin = add_user(db_session, "admin@example.com", role="admin")
    add_user(db_session, "admin2@example.com", role="admin", minutes=1)
    sign_in(client, "admin@example.com")

    response = remove(client, admin)

    assert response.status_code == 403
    assert response.json() == {"detail": "You cannot remove your own account."}
    db_session.refresh(admin)
    assert admin.deleted_at is None


def test_r11_last_active_admin_cannot_be_removed(db_session):
    """As in M2.2, the API always has another admin acting, so check the controller."""
    only_admin = add_user(db_session, "admin@example.com", role="admin")
    actor = add_user(db_session, "op@example.com", minutes=1)

    with pytest.raises(HTTPException) as error:
        remove_user(db_session, actor, only_admin.id)

    assert error.value.status_code == 409
    db_session.refresh(only_admin)
    assert only_admin.deleted_at is None


def test_another_admin_can_be_removed_while_one_remains(client, db_session):
    add_user(db_session, "admin@example.com", role="admin")
    other = add_user(db_session, "admin2@example.com", role="admin", minutes=1)
    sign_in(client, "admin@example.com")

    assert remove(client, other).status_code == 204


def test_remove_user_refuses_operators(client, db_session):
    target = add_user(db_session, "op2@example.com", minutes=1)
    add_user(db_session, "op@example.com", minutes=2)
    sign_in(client, "op@example.com")

    assert remove(client, target).status_code == 403
    db_session.refresh(target)
    assert target.deleted_at is None


def test_remove_user_returns_404_for_unknown_or_already_removed_users(client, db_session):
    add_user(db_session, "admin@example.com", role="admin")
    op = add_user(db_session, "op@example.com", minutes=1)
    sign_in(client, "admin@example.com")

    assert remove(client, op).status_code == 204
    assert remove(client, op).status_code == 404
    assert client.delete(f"/api/users/{uuid.uuid4()}").status_code == 404


# ---------- M2.7 add a user (decision D-020) ----------

def new_user(**overrides):
    return {"first_name": "New", "last_name": "Person", "email": "New.Person@example.com", "password": PASSWORD, **overrides}


def test_adding_a_user_requires_an_admin(client, db_session):
    assert client.post("/api/users", json=new_user()).status_code == 401
    add_user(db_session, "op@example.com")
    sign_in(client, "op@example.com")

    assert client.post("/api/users", json=new_user()).status_code == 403
    assert db_session.query(User).count() == 1


def test_admin_adds_an_operator_who_can_sign_in(client, db_session):
    add_user(db_session, "admin@example.com", role="admin")
    sign_in(client, "admin@example.com")

    response = client.post("/api/users", json=new_user(first_name="  New  "))

    assert response.status_code == 201
    body = response.json()
    assert (body["first_name"], body["email"], body["role"], body["is_active"]) == ("New", "new.person@example.com", "operator", True)
    assert not any("password" in key for key in body)
    stored = db_session.query(User).filter(User.email == "new.person@example.com").one()
    assert stored.password_hash.startswith("$argon2")
    assert client.get("/api/auth/me").json()["email"] == "admin@example.com"  # the admin stays signed in
    with TestClient(fastapi_app, base_url="http://localhost") as their_client:
        sign_in(their_client, "new.person@example.com")
        assert their_client.get("/api/users").status_code == 403


def test_email_must_be_new_ignoring_case(client, db_session):
    add_user(db_session, "admin@example.com", role="admin")
    sign_in(client, "admin@example.com")

    response = client.post("/api/users", json=new_user(email="ADMIN@example.com"))

    assert response.status_code == 409


@pytest.mark.parametrize(
    ("field", "value"),
    [("first_name", " A "), ("last_name", ""), ("email", "not-an-email"), ("password", "short"), ("role", "admin")],
)
def test_adding_a_user_validates_the_body(client, db_session, field, value):
    add_user(db_session, "admin@example.com", role="admin")
    sign_in(client, "admin@example.com")

    response = client.post("/api/users", json=new_user(**{field: value}))

    assert response.status_code == 422
    assert response.json()["detail"][0]["loc"][-1] == field
