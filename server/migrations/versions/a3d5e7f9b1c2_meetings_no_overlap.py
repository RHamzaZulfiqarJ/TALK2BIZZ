"""Meetings: one organiser cannot have overlapping confirmed meetings (rule R7)

Needs the btree_gist extension, which provides GiST equality for the UUID
organiser_id. Supabase includes it; on a self-hosted PostgreSQL install the
contrib extensions first.

Revision ID: a3d5e7f9b1c2
Revises: 5b8e2c4d6f10
Create Date: 2026-12-16 00:00:00

"""
from typing import Sequence, Union

from alembic import op


# revision identifiers, used by Alembic.
revision: str = 'a3d5e7f9b1c2'
down_revision: Union[str, Sequence[str], None] = '5b8e2c4d6f10'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.execute('CREATE EXTENSION IF NOT EXISTS btree_gist')
    op.execute(
        """
        ALTER TABLE meetings
        ADD CONSTRAINT ex_meetings_organiser_overlap
        EXCLUDE USING gist (organiser_id WITH =, tstzrange(starts_at, ends_at) WITH &&)
        WHERE (status = 'confirmed')
        """
    )


def downgrade() -> None:
    # The extension is left installed: other objects may use it.
    op.execute('ALTER TABLE meetings DROP CONSTRAINT ex_meetings_organiser_overlap')
