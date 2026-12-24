#!/usr/bin/env python3
# SPDX-FileCopyrightText: 2026 Pavel Valentov and Knowledge Contract Arcana contributors
# SPDX-License-Identifier: Apache-2.0
"""Compile the page of the counting argument from its three supplied Markdown files.

The files are kept as supplied. Two things are done to the output: LINK becomes the folder of the proof at a
pinned commit, and a power written 2^N is shown as a superscript. No sentence is written here.
"""
from __future__ import annotations

from hashlib import sha256
import html as escaping
import json
from pathlib import Path
import re

from build_data_compression import html

ROOT = Path(__file__).resolve().parents[1]
FOLDER = ROOT / "src" / "content" / "counting-argument"
LANGS = ("en", "ru", "zh-Hans")
ROUTE = "data-compression/counting-argument"
SOURCE = re.compile(r"https://github\.com/Arcanada-one/knowledge-contract/tree/[0-9a-f]{40}/proofs/counting-argument")


def compile_page(text: str, language: str, source_url: str, description: str, sentence: str) -> dict:
    if text.count("](LINK)") != 1 or not text.startswith("# "):
        raise ValueError(f"{language}: expected a title and exactly one LINK")
    title, body = text[2:].split("\n", 1)
    body = body.replace("](LINK)", f"]({source_url})")
    content = re.sub(r"2\^(\d+)", r"2<sup>\1</sup>", html(body))
    if not description:
        raise ValueError(f"{language}: no page description in the manifest")
    second = content.find("<h2", content.find("<h2") + 1)
    if not sentence or second < 0:
        raise ValueError(f"{language}: no check sentence or no place for it")
    content = content[:second] + f"<p>{escaping.escape(sentence)}</p>\n" + content[second:]
    return {"title": title.strip(), "description": description, "html": content}


def compile_counting(folder: Path = FOLDER) -> dict:
    manifest = json.loads((folder / "manifest.json").read_text(encoding="utf-8"))
    files = manifest.get("files", [])
    source_url = manifest.get("source_url", "")
    if (manifest.get("schema_version") != 1 or manifest.get("route") != ROUTE
            or [item.get("language") for item in files] != list(LANGS) or not SOURCE.fullmatch(source_url)):
        raise ValueError("counting argument manifest must list en, ru and zh-Hans and a pinned source folder")
    pages = {}
    for item in files:
        data = (folder / f"{item['language']}.md").read_bytes()
        if sha256(data).hexdigest() != item.get("sha256"):
            raise ValueError(f"counting argument source hash mismatch: {item['language']}")
        pages[item["language"]] = compile_page(data.decode("utf-8"), item["language"], source_url, item.get("description", ""), item.get("check_sentence", ""))
    return {"route": ROUTE, "source_url": source_url, "pages": pages}


if __name__ == "__main__":
    print(json.dumps(compile_counting(), ensure_ascii=False))
