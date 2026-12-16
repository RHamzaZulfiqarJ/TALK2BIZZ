"""Enable row-level security on every table

Supabase publishes tables in the public schema through its REST API to the
`anon` and `authenticated` roles. With RLS enabled and no policies, those roles
see no rows, while the FastAPI server, which connects as the table owner
(`postgres`), keeps full access. The app never uses the Supabase API.

Every new table must be added here or enable RLS in its own migration
(docs/conventions.md); tests/test_migrations.py checks this.

Revision ID: c9e1f3a5b7d2
Revises: a3d5e7f9b1c2
Create Date: 2026-12-16 00:00:00

"""
from typing import Sequence, Union

from alembic import op


# revision identifiers, used by Alembic.
revision: str = 'c9e1f3a5b7d2'
down_revision: Union[str, Sequence[str], None] = 'a3d5e7f9b1c2'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None

TABLES = [
    'alembic_version',
    'users',
    'user_sessions',
    'businesses',
    'contacts',
    'business_searches',
    'search_results',
    'business_analyses',
    'lead_status_history',
    'agent_configs',
    'call_approvals',
    'calls',
    'call_turns',
    'call_events',
    'call_extractions',
    'follow_ups',
    'meetings',
    'notifications',
]


def upgrade() -> None:
    for table in TABLES:
        op.execute(f'ALTER TABLE {table} ENABLE ROW LEVEL SECURITY')


def downgrade() -> None:
    for table in reversed(TABLES):
        op.execute(f'ALTER TABLE {table} DISABLE ROW LEVEL SECURITY')
