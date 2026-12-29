"""New accounts are operators by default (decision D-020)

Only the column default changes; existing accounts keep their role.

Revision ID: d4b6f8a0c2e5
Revises: c9e1f3a5b7d2
Create Date: 2026-12-29 00:00:00

"""
from typing import Sequence, Union

from alembic import op


# revision identifiers, used by Alembic.
revision: str = 'd4b6f8a0c2e5'
down_revision: Union[str, Sequence[str], None] = 'c9e1f3a5b7d2'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.alter_column('users', 'role', server_default='operator')


def downgrade() -> None:
    op.alter_column('users', 'role', server_default='admin')
