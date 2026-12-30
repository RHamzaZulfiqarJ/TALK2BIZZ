"""Keep the database docs in step with the models (docs/conventions.md, "Schema changes").

If a test here fails after a model change, update docs/database/erd.md or
docs/database/data-dictionary.md in the same commit.
"""

import re
from pathlib import Path

import pytest

import app.models  # noqa: F401  (registers every table)
from app.controllers.businesses import LEAD_STATUS_TRANSITIONS
from app.database import Base
from app.models import values

DOCS = Path(__file__).resolve().parents[2] / "docs" / "database"


def erd_columns() -> dict[str, set[str]]:
    """Table name -> column names, parsed from the Mermaid erDiagram in erd.md."""
    text = (DOCS / "erd.md").read_text(encoding="utf-8")
    diagram = re.search(r"```mermaid\n(.*?)```", text, re.S).group(1)
    tables = {}
    for name, body in re.findall(r"^\s*(\w+) \{\n(.*?)^\s*\}", diagram, re.S | re.M):
        tables[name] = {line.split()[1] for line in body.strip().splitlines() if line.strip()}
    return tables


def test_erd_lists_every_table():
    assert set(erd_columns()) == set(Base.metadata.tables)


@pytest.mark.parametrize("table", sorted(Base.metadata.tables))
def test_erd_columns_match_model(table):
    model_columns = set(Base.metadata.tables[table].columns.keys())
    assert erd_columns().get(table) == model_columns


VALUE_LISTS = {
    name: value for name, value in vars(values).items()
    if name.isupper() and isinstance(value, tuple)
}


@pytest.mark.parametrize("name", sorted(VALUE_LISTS))
def test_data_dictionary_lists_every_allowed_value(name):
    dictionary = (DOCS / "data-dictionary.md").read_text(encoding="utf-8")
    missing = [v for v in VALUE_LISTS[name] if f"`{v}`" not in dictionary]
    assert not missing, f"{name}: add {missing} to data-dictionary.md"


def test_lead_status_transitions_match_the_data_dictionary():
    dictionary = (DOCS / "data-dictionary.md").read_text(encoding="utf-8")
    section = dictionary.split("## Lead status transitions")[1].split("\n## ")[0]
    documented = {
        row[1]: set(re.findall(r"`(\w+)`", row[2]))
        for row in re.finditer(r"^\| `(\w+)` \| (.*) \|$", section, re.M)
    }
    assert documented == LEAD_STATUS_TRANSITIONS
