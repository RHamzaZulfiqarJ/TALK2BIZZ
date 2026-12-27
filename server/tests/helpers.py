"""Shared test helpers: create users and sign in through the API."""

from datetime import datetime, timedelta, timezone

from app.core.security import hash_password
from app.models.user import User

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
