"""Tests run against a throwaway SQLite database, never the real Postgres."""

import os

# Must be set before the app (and its settings/engine) is imported.
os.environ["DATABASE_URL"] = "sqlite://"

import warnings

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine, event
from sqlalchemy.exc import SAWarning
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

import app.models  # noqa: F401  (registers tables on Base.metadata)
from app.database import Base, get_db
from app.main import app as fastapi_app

engine = create_engine(
    "sqlite://",
    connect_args={"check_same_thread": False},
    poolclass=StaticPool,
)


@event.listens_for(engine, "connect")
def _enable_sqlite_foreign_keys(dbapi_connection, _record):
    # SQLite ignores foreign keys (and ON DELETE rules) unless asked.
    dbapi_connection.execute("PRAGMA foreign_keys=ON")
TestingSession = sessionmaker(autocommit=False, autoflush=False, bind=engine)


def override_get_db():
    db = TestingSession()
    try:
        yield db
    finally:
        db.close()


@pytest.fixture(autouse=True)
def schema():
    """Fresh tables for every test."""
    with engine.begin() as connection:
        connection.exec_driver_sql("PRAGMA foreign_keys=ON")
    Base.metadata.create_all(engine)
    yield
    # contacts and calls reference each other, so foreign keys are switched off
    # while dropping (SQLite cannot drop that cycle in any order otherwise).
    with engine.begin() as connection:
        connection.exec_driver_sql("PRAGMA foreign_keys=OFF")
    with warnings.catch_warnings():
        warnings.simplefilter("ignore", SAWarning)  # "can't sort tables for DROP"
        Base.metadata.drop_all(engine)


@pytest.fixture()
def client():
    fastapi_app.dependency_overrides[get_db] = override_get_db
    with TestClient(fastapi_app, base_url="http://localhost") as test_client:
        yield test_client
    fastapi_app.dependency_overrides.clear()


@pytest.fixture()
def db_session():
    db = TestingSession()
    try:
        yield db
    finally:
        db.rollback()
        db.close()
