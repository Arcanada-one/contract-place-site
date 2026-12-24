#!/usr/bin/env python3
# SPDX-FileCopyrightText: 2026 Pavel Valentov and Knowledge Contract Arcana contributors
# SPDX-License-Identifier: Apache-2.0
"""Compile the Data Compression section from its three supplied Markdown files.

Each file holds the page text, a horizontal rule, and a table of interface labels and the page description.
The page text is split into six parts; no sentence is written here. The roadmap table stays whole in the last
part, and each work part repeats the rows of its own direction.
"""
from __future__ import annotations

from hashlib import sha256
import json
from pathlib import Path
import re
import subprocess

ROOT = Path(__file__).resolve().parents[1]
FOLDER = ROOT / "src" / "content" / "data-compression"
LANGS = ("en", "ru", "zh-Hans")
ROUTE = "data-compression"
PARTS = (("overview", "Overview"), ("scientific-works", "Scientific works"), ("proofs", "Proofs"),
         ("engineering", "Engineering"), ("benchmarks", "Benchmarks"), ("roadmap", "Roadmap"))
LABELS = ("Title", "Overview", "Scientific works", "Proofs", "Engineering", "Benchmarks", "Roadmap", "planned",
          "Page description")


def html(markdown: str) -> str:
    result = subprocess.run(["pandoc", "--from=gfm", "--to=html5", "--wrap=none", "--fail-if-warnings"],
                            input=markdown, text=True, capture_output=True)
    if result.returncode:
        raise ValueError(f"pandoc failed: {result.stderr.strip()}")
    return result.stdout


def cells(row: str) -> list[str]:
    return [cell.strip() for cell in row.strip().strip("|").split("|")]


def compile_page(text: str, language: str) -> dict:
    pieces = text.split("\n---\n")
    if len(pieces) != 2:
        raise ValueError(f"{language}: expected the page text, one rule and the label table")
    body, tail = pieces
    labels = dict(cells(line) for line in tail.splitlines() if line.startswith("|") and not line.startswith("|---"))
    labels.pop("Key", None)
    labels.pop("Ключ", None)
    labels.pop("键", None)
    if set(labels) != set(LABELS) or not all(labels.values()):
        raise ValueError(f"{language}: the label table must hold exactly: {', '.join(LABELS)}")
    sections = re.split(r"(?m)^## ", body)
    if len(sections) != 3 or not sections[0].startswith("# "):
        raise ValueError(f"{language}: expected a title, an introduction and two headed sections")
    title, introduction = sections[0][2:].split("\n", 1)
    if title.strip() != labels["Title"]:
        raise ValueError(f"{language}: the title differs from its label")
    comparison = "### " + sections[1]
    roadmap_lines = sections[2].split("\n")[1:]
    table = [line for line in roadmap_lines if line.startswith("|")]
    closing = "\n".join(line for line in roadmap_lines if not line.startswith("|")).strip()
    head, rows = table[:2], table[2:]
    if len(rows) != 8 or not closing:
        raise ValueError(f"{language}: expected eight roadmap rows and a closing paragraph")

    def table_of(selected: list[str], label: str) -> str:
        return (f'<div class="table-scroll" role="region" aria-label="{label}" tabindex="0">'
                + html("\n".join(head + selected)) + "</div>")

    parts, used = [], 0
    for key, label in PARTS:
        name = labels[label]
        if key == "overview":
            content = html(introduction) + html(comparison)
        elif key == "roadmap":
            content = table_of(rows, name)
        else:
            own = [row for row in rows if cells(row)[0] == name]
            if not own:
                raise ValueError(f"{language}: no roadmap row for {name}")
            used += len(own)
            content = table_of(own, name) + (html(closing) if key == "proofs" else "")
        parts.append({"id": key, "title": name, "html": content})
    if used != len(rows) - 1:
        raise ValueError(f"{language}: every row but the introduction must belong to one part")
    return {"labels": labels, "title": labels["Title"], "description": labels["Page description"], "parts": parts}


def compile_section(folder: Path = FOLDER) -> dict:
    manifest = json.loads((folder / "manifest.json").read_text(encoding="utf-8"))
    files = manifest.get("files", [])
    if (manifest.get("schema_version") != 1 or manifest.get("route") != ROUTE
            or [item.get("language") for item in files] != list(LANGS)):
        raise ValueError("Data Compression manifest must list en, ru and zh-Hans")
    pages = {}
    for item in files:
        data = (folder / f"{item['language']}.md").read_bytes()
        if sha256(data).hexdigest() != item.get("sha256"):
            raise ValueError(f"Data Compression source hash mismatch: {item['language']}")
        pages[item["language"]] = {**compile_page(data.decode("utf-8"), item["language"]),
                                   "source_sha256": item["sha256"]}
    return {"route": ROUTE, "pages": pages}


if __name__ == "__main__":
    print(json.dumps(compile_section(), ensure_ascii=False))
