"""Fail the build when YAML front matter is invalid.

MkDocs is silent about broken front matter: it falls back to an empty dict,
leaves ``---``/``title:`` in the page body and ignores ``hide:``. That is how
the public site once shipped a lesson page with raw ``title:`` text, the site
sidebar and an extra TOC column squeezed next to the mission shell.

A value with an unquoted ``": "`` inside is enough to trigger it, e.g.
``description: Как понять датафрейм: пропуски и типы``. Quote such values.
"""
from __future__ import annotations

import logging
from pathlib import Path

import yaml
from mkdocs.exceptions import Abort
from mkdocs.utils.meta import YAML_RE

log = logging.getLogger("mkdocs.hooks.frontmatter")

HINT = (
    'Значения с ": " внутри берите в кавычки: '
    'description: "Как понять датафрейм: пропуски и типы".'
)


def _where(path: Path, docs_dir: Path, mark: yaml.Mark | None) -> str:
    name = path.relative_to(docs_dir)
    if mark is None:
        return str(name)
    # YAML_RE captures the block after the opening "---" line, hence + 2.
    return f"{name}:{mark.line + 2}"


def on_pre_build(config) -> None:
    docs_dir = Path(config["docs_dir"])
    problems: list[str] = []

    for path in sorted(docs_dir.rglob("*.md")):
        text = path.read_text(encoding="utf-8")
        match = YAML_RE.match(text)
        if not match:
            continue
        try:
            data = yaml.safe_load(match.group(1))
        except yaml.YAMLError as exc:
            mark = getattr(exc, "problem_mark", None)
            problem = getattr(exc, "problem", None) or str(exc).splitlines()[0]
            problems.append(f"{_where(path, docs_dir, mark)}: {problem}")
            continue
        if data is not None and not isinstance(data, dict):
            problems.append(f"{path.relative_to(docs_dir)}: front matter должен быть словарём")

    if problems:
        raise Abort(
            "\n".join(
                [
                    "Невалидный YAML во front matter:",
                    *("  " + line for line in problems),
                    HINT,
                ]
            )
        )
