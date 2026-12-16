"""M1 Foundation: health, list format, roles, error handling, integrations, seed."""

import pytest
from fastapi import Depends, FastAPI
from fastapi.testclient import TestClient
from sqlalchemy.exc import OperationalError
from sqlalchemy.orm import Session

from app.config import settings
from app.core.dependencies import get_current_user, require_admin
from app.core.errors import register_error_handlers
from app.core.pagination import MAX_PAGE_SIZE, Page, PageParams, paginate
from app.core.security import verify_password
from app.database import get_db
from app.integrations import Registry
from app.main import app as fastapi_app
from app.models import AgentConfig, Business, Contact, User
from app.routes.auth import router as auth_router
from app.schemas.user import UserResponse
from app.seed import SeedRefused, load_sample_businesses, seed
from tests.conftest import override_get_db


# ---------- a small app with test-only routes ----------

def make_test_app() -> FastAPI:
    app = FastAPI()
    register_error_handlers(app)
    app.include_router(auth_router, prefix="/api/auth")

    @app.get("/users", response_model=Page[UserResponse])
    def list_users(params: PageParams = Depends(), db: Session = Depends(get_db),
                   _user: User = Depends(get_current_user)):
        return paginate(db.query(User).order_by(User.email), params)

    @app.get("/admin-only")
    def admin_only(user: User = Depends(require_admin)):
        return {"role": user.role}

    @app.post("/broken-rule")
    def broken_rule(db: Session = Depends(get_db)):
        business = Business(name="X")
        db.add(business)
        db.flush()
        db.add(Contact(business_id=business.id, do_not_contact=True))  # no dnc_requested_at
        db.commit()

    @app.get("/crash")
    def crash():
        raise RuntimeError("secret internal detail")

    app.dependency_overrides[get_db] = override_get_db
    return app


@pytest.fixture()
def test_client():
    with TestClient(make_test_app(), base_url="http://localhost", raise_server_exceptions=False) as client:
        yield client


def sign_in(client, email="admin@example.com", role="admin", db=None):
    client.post("/api/auth/register", json={
        "first_name": "Test", "last_name": "User", "email": email, "password": "password123",
    })
    if role != "admin":
        user = db.query(User).filter(User.email == email).one()
        user.role = role
        db.commit()
    client.post("/api/auth/login", json={"email": email, "password": "password123"})


# ---------- health ----------

def test_health_reports_database_ok(client):
    response = client.get("/api/health")

    assert response.status_code == 200
    assert response.json() == {"status": "ok", "database": "ok", "environment": settings.app_env}


def test_health_reports_unreachable_database(client):
    class BrokenSession:
        def execute(self, *args, **kwargs):
            raise OperationalError("SELECT 1", {}, Exception("connection refused"))

    fastapi_app.dependency_overrides[get_db] = lambda: BrokenSession()

    response = client.get("/api/health")

    assert response.status_code == 503
    assert response.json()["database"] == "unreachable"


# ---------- list format ----------

def test_list_returns_standard_page(test_client, db_session):
    sign_in(test_client)
    for i in range(4):
        db_session.add(User(first_name="U", last_name=str(i), email=f"u{i}@example.com", password_hash="x"))
    db_session.commit()

    response = test_client.get("/users", params={"page": 2, "page_size": 2})

    assert response.status_code == 200
    body = response.json()
    assert set(body) == {"items", "total", "page", "page_size"}
    assert body["total"] == 5
    assert body["page"] == 2 and body["page_size"] == 2
    assert [u["email"] for u in body["items"]] == ["u1@example.com", "u2@example.com"]
    assert "password_hash" not in body["items"][0]


@pytest.mark.parametrize("params", [{"page": 0}, {"page_size": 0}, {"page_size": MAX_PAGE_SIZE + 1}])
def test_list_rejects_bad_page_parameters(test_client, params):
    sign_in(test_client)

    assert test_client.get("/users", params=params).status_code == 422


def test_page_past_the_end_is_empty(test_client):
    sign_in(test_client)

    body = test_client.get("/users", params={"page": 9}).json()

    assert body["items"] == [] and body["total"] == 1


# ---------- roles ----------

def test_admin_route_allows_admin(test_client):
    sign_in(test_client)

    assert test_client.get("/admin-only").json() == {"role": "admin"}


def test_admin_route_refuses_operator(test_client, db_session):
    sign_in(test_client, email="op@example.com", role="operator", db=db_session)

    response = test_client.get("/admin-only")

    assert response.status_code == 403
    assert response.json() == {"detail": "You do not have permission to do this."}


def test_admin_route_requires_sign_in(test_client):
    assert test_client.get("/admin-only").status_code == 401


# ---------- error handling ----------

def test_broken_database_rule_returns_409_with_constraint_name(test_client):
    response = test_client.post("/broken-rule")

    assert response.status_code == 409
    assert "ck_contacts_dnc_has_timestamp" in response.json()["detail"]


def test_unexpected_error_returns_generic_500(test_client):
    response = test_client.get("/crash")

    assert response.status_code == 500
    assert response.json() == {"detail": "Something went wrong on the server."}
    assert "secret" not in response.text


# ---------- integrations registry ----------

def test_registry_creates_the_named_implementation():
    registry: Registry[object] = Registry("analyzer")

    @registry.register("stub")
    class StubAnalyzer:
        pass

    assert isinstance(registry.create("stub"), StubAnalyzer)
    assert registry.names == ["stub"]


def test_registry_rejects_unknown_and_duplicate_names():
    registry: Registry[object] = Registry("analyzer")
    registry.register("stub")(object)

    with pytest.raises(ValueError, match="Unknown analyzer implementation 'model'. Available: stub"):
        registry.create("model")
    with pytest.raises(ValueError, match="already registered"):
        registry.register("stub")(object)


# ---------- seed ----------

def test_seed_creates_admin_config_and_sample_businesses(db_session):
    result = seed(db_session, "Owner@Example.com", "password123")

    admin = db_session.query(User).one()
    assert result.admin_created and admin.role == "admin" and admin.email == "owner@example.com"
    assert verify_password("password123", admin.password_hash)
    assert db_session.query(AgentConfig).one().created_by == admin.id
    assert result.businesses_created == len(load_sample_businesses()) == db_session.query(Business).count()
    assert {b.source for b in db_session.query(Business)} == {"sample"}


def test_seed_is_safe_to_run_twice(db_session):
    seed(db_session, "owner@example.com", "password123")

    again = seed(db_session, "owner@example.com", "other-password")

    assert not again.admin_created and not again.agent_config_created
    assert again.businesses_created == 0
    assert again.businesses_existing == len(load_sample_businesses())
    assert verify_password("password123", db_session.query(User).one().password_hash)


def test_seed_generates_password_when_none_given(db_session):
    result = seed(db_session, "owner@example.com")

    assert result.generated_password
    assert verify_password(result.generated_password, db_session.query(User).one().password_hash)


def test_seed_refuses_production(db_session, monkeypatch):
    monkeypatch.setattr(settings, "app_env", "production")

    with pytest.raises(SeedRefused):
        seed(db_session, "owner@example.com", "password123")
    assert db_session.query(User).count() == 0


def test_sample_businesses_are_clearly_fictional():
    for business in load_sample_businesses():
        assert "phone" not in business
        for url in (business["website_url"], business["social_media_url"]):
            assert url is None or ".example" in url
