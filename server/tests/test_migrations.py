"""Checks on the migration chain, using Alembic's offline SQL (no database needed)."""

import os
import re
import subprocess
import sys
from pathlib import Path

import app.models  # noqa: F401  (registers every table)
from app.database import Base

SERVER = Path(__file__).resolve().parents[1]


def migration_sql() -> str:
    """SQL for base -> head, rendered for PostgreSQL without connecting."""
    env = {**os.environ, "DATABASE_URL": "postgresql+psycopg://offline@localhost/offline"}
    result = subprocess.run(
        [sys.executable, "-m", "alembic", "upgrade", "base:head", "--sql"],
        cwd=SERVER, env=env, capture_output=True, text=True, check=True,
    )
    return result.stdout


def test_every_table_has_row_level_security():
    """Supabase exposes public tables through its REST API unless RLS is on."""
    sql = migration_sql()
    enabled = set(re.findall(r"ALTER TABLE (\w+) ENABLE ROW LEVEL SECURITY", sql))
    missing = sorted(set(Base.metadata.tables) - enabled)
    assert not missing, f"Enable row-level security for {missing} in a migration"
