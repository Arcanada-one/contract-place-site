#!/usr/bin/env python3
# SPDX-FileCopyrightText: 2026 Pavel Valentov and Knowledge Contract Arcana contributors
# SPDX-License-Identifier: Apache-2.0
"""Compile site-local daily journal Markdown into catalogue data.

Source of record: src/content/journal/<folder>/{en,ru,zh-Hans}.md plus
src/content/journal/manifest.json (slug, date, per-language file + sha256).
Bodies are converted with Pandoc 3.1.3. A daily issue is added by placing three
language files, appending a manifest entry, and rebuilding.
"""
from __future__ import annotations

from hashlib import sha256
from html import escape, unescape
import json
from pathlib import Path
import re
import subprocess
import sys
import unicodedata

from build_publication import csp_table_classes

ROOT = Path(__file__).resolve().parents[1]
JOURNAL_ROOT = ROOT / "src" / "content" / "journal"
MANIFEST_PATH = JOURNAL_ROOT / "manifest.json"
# A cover smaller than this is a blank placeholder frame, not an illustration (P0 mobile, 2026-12-15).
MIN_COVER_BYTES = 2048
# CF-03 / CF-11 v1.1 (2026-12-17): a cover carries per-language alt text of 1..125 Unicode code points.
MAX_ALT_CHARS = 125


def _one_line(text: str) -> bool:
    """True when text holds no control character (Cc: LF, CR, TAB, NUL, NEL...) and no line or paragraph separator."""
    return not any(unicodedata.category(char) in ("Cc", "Zl", "Zp") for char in text)
LANGS = ("en", "ru", "zh-Hans")
PANDOC_VERSION = "3.1.3"
FRONT_MATTER = re.compile(r"\A---\r?\n(.*?)\r?\n---\r?\n(.*)\Z", re.S)
ANCHOR_TAG = re.compile(r"<a\s+([^>]*?)>(.*?)</a>", re.I | re.S)
TABLE_BLOCK = re.compile(r"<table\b[^>]*>[\s\S]*?</table>", re.I)
PRE_OPEN = re.compile(r"<pre(\s[^>]*)?>", re.I)
OPEN_COVER = {
    "en": "Open full-size cover",
    "ru": "Открыть обложку в полном размере",
    "zh-Hans": "查看封面原图",
}
FULL_SIZE = {
    "en": "Full size",
    "ru": "Полный размер",
    "zh-Hans": "查看原图",
}
COVER_NOTE = {
    "en": "Editorial illustration; not an experimental result.",
    "ru": "Редакционная иллюстрация; не результат эксперимента.",
    "zh-Hans": "编辑插图，并非实验结果。",
}
TABLE_REGION = {
    "en": "Scrollable data table",
    "ru": "Прокручиваемая таблица данных",
    "zh-Hans": "可滚动数据表",
}
CODE_REGION = {
    "en": "Scrollable code block",
    "ru": "Прокручиваемый блок кода",
    "zh-Hans": "可滚动代码块",
}


def run(command: list[str], text: str | None = None) -> str:
    result = subprocess.run(command, input=text, text=True, capture_output=True)
    if result.returncode:
        raise ValueError(f"{' '.join(command)} failed: {result.stderr.strip()}")
    return result.stdout


def require_pandoc() -> None:
    version = run(["pandoc", "--version"]).splitlines()[0].split()[1]
    if version != PANDOC_VERSION:
        raise ValueError(f"Expected Pandoc {PANDOC_VERSION}, found {version}")


def front_matter_scalar(value: str) -> str:
    """Decode one front-matter value; a double-quoted YAML scalar may escape only \\" and \\\\."""
    value = value.strip()
    if len(value) >= 2 and value[0] == value[-1] == '"':
        def decode(match: re.Match[str]) -> str:
            if match.group(1) not in '"\\':
                raise ValueError(f"Unsupported front-matter escape: \\{match.group(1)}")
            return match.group(1)
        return re.sub(r"\\(.)", decode, value[1:-1])
    return value.strip('"')


def parse_front_matter(text: str) -> tuple[dict[str, str], str]:
    match = FRONT_MATTER.match(text)
    if not match:
        raise ValueError("Journal Markdown must start with YAML front matter")
    meta: dict[str, str] = {}
    for line in match.group(1).splitlines():
        if not line.strip() or line.lstrip().startswith("#"):
            continue
        if ":" not in line:
            raise ValueError(f"Invalid front-matter line: {line}")
        key, value = line.split(":", 1)
        meta[key.strip()] = front_matter_scalar(value)
    return meta, match.group(2).lstrip("\n")


def digest(path: Path) -> str:
    return sha256(path.read_bytes()).hexdigest()


def decorate_inline_links(html: str) -> str:
    """Keep https Markdown/autolink anchors clickable; leave other schemes as plain text.

    https targets become <a href="...">…</a> with rel="noopener noreferrer".
    Pandoc's automatic email links keep their original visible text.
    Other targets are rendered as plain [text](url) literals.
    """

    def replace(match: re.Match[str]) -> str:
        attrs = match.group(1)
        inner = match.group(2)
        href_match = re.search(r'\bhref="([^"]*)"', attrs)
        if not href_match:
            return match.group(0)
        # Pandoc has escaped the address once already; escape() below must see the plain one.
        href = unescape(href_match.group(1))
        if href.startswith("https://"):
            return f'<a href="{escape(href, quote=True)}" rel="noopener noreferrer">{inner}</a>'
        text = unescape(re.sub(r"<[^>]+>", "", inner))
        if re.search(r'(?:^|\s)class="email"(?=\s|$)', attrs) and href == "mailto:" + text:
            return escape(text)
        return escape(f"[{text}]({href})")

    return ANCHOR_TAG.sub(replace, html)


def decorate_scrollable_blocks(html: str, lang: str = "en") -> str:
    """Wrap rendered tables and annotate code blocks as keyboard-scrollable regions (H-61)."""
    table_label = escape(TABLE_REGION.get(lang, TABLE_REGION["en"]), quote=True)
    code_label = escape(CODE_REGION.get(lang, CODE_REGION["en"]), quote=True)

    def wrap_table(match: re.Match[str]) -> str:
        return (
            f'<div class="table-scroll" role="region" tabindex="0" aria-label="{table_label}">'
            f"{match.group(0)}</div>"
        )

    def annotate_pre(match: re.Match[str]) -> str:
        attrs = match.group(1) or ""
        if re.search(r"\btabindex\s*=", attrs, re.I):
            return match.group(0)
        return f'<pre{attrs} tabindex="0" role="region" aria-label="{code_label}">'

    return PRE_OPEN.sub(annotate_pre, TABLE_BLOCK.sub(wrap_table, html))


def render_cover_figure(cover: str, alt: str, title: str, lang: str) -> str:
    alt_esc = escape(alt, quote=True)
    title_esc = escape(title, quote=True)
    note_esc = escape(COVER_NOTE[lang], quote=True)
    open_esc = escape(f"{OPEN_COVER[lang]}: {alt}", quote=True)
    full_esc = escape(FULL_SIZE[lang], quote=False)
    return (
        f'<figure class="journal-cover-figure">'
        f'<a class="journal-cover-trigger" href="/assets/{cover}" target="_blank" rel="noopener"'
        f' data-lightbox-trigger data-lightbox-src="/assets/{cover}"'
        f' data-lightbox-alt="{alt_esc}" data-lightbox-title="{title_esc}"'
        f' data-lightbox-credit="{note_esc}" data-lightbox-dims="1280×720 px"'
        f' aria-label="{open_esc}">'
        f'<img src="/assets/{cover}" alt="{alt_esc}" width="1280" height="720">'
        f'<span class="cover-expand-badge" aria-hidden="true">{full_esc}</span>'
        f'</a>'
        f'<figcaption>{escape(alt, quote=False)} · {escape(COVER_NOTE[lang], quote=False)}</figcaption>'
        f'</figure>\n'
    )


def render_body(body: str, lang: str = "en") -> str:
    # Match the publication renderer: GFM identifiers and bare URLs become ordinary links.
    html = run(
        [
            "pandoc",
            # Disable smart typography so manuscript apostrophes and dashes stay literal.
            "--from=markdown+gfm_auto_identifiers+autolink_bare_uris-smart",
            "--to=html5",
            "--mathml",
            "--no-highlight",
            "--wrap=none",
        ],
        body,
    ).strip()
    # Use the canonical renderer's local table classes before publishing or
    # syndicating the same HTML. Importing the helper does not run a build.
    return decorate_scrollable_blocks(decorate_inline_links(csp_table_classes(html)), lang)


def compile_journal(site: Path | None = None) -> list[dict]:
    """Verify the manifest against committed files and return compiled issues (newest first)."""
    require_pandoc()
    source = (site or ROOT) / "src"
    root = source / "content" / "journal"
    manifest_path = root / "manifest.json"
    manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
    if manifest.get("schema_version") != 1 or not isinstance(manifest.get("issues"), list):
        raise ValueError("Unsupported journal manifest")
    issues: list[dict] = []
    seen_slugs: set[str] = set()
    for entry in manifest["issues"]:
        slug = entry["slug"]
        date = entry["date"]
        folder = entry["folder"]
        if slug in seen_slugs:
            raise ValueError(f"Duplicate journal slug: {slug}")
        seen_slugs.add(slug)
        if not re.fullmatch(r"[a-z0-9]+(?:-[a-z0-9]+)*", slug):
            raise ValueError(f"Invalid journal slug: {slug}")
        if not re.fullmatch(r"\d{4}-\d{2}-\d{2}", date):
            raise ValueError(f"Invalid journal date: {date}")
        languages = entry.get("languages") or {}
        if set(languages) != set(LANGS):
            raise ValueError(f"Journal issue {slug} must declare en, ru and zh-Hans")
        cover_alt: dict[str, str] = {}
        if "image_alt" in entry and "cover" not in entry:
            raise ValueError(f"Journal issue {slug} has image_alt but no cover")
        if "cover" in entry:
            cover = entry["cover"]
            if cover != f"{slug}.webp" or not (source / "site" / "assets" / cover).is_file():
                raise ValueError(f"Missing or invalid cover for journal issue {slug}")
            if (source / "site" / "assets" / cover).stat().st_size < MIN_COVER_BYTES:
                raise ValueError(f"Placeholder cover for journal issue {slug}: under {MIN_COVER_BYTES} bytes; omit the cover instead")
            alts = entry.get("image_alt")
            if not isinstance(alts, dict) or set(alts) != set(LANGS):
                raise ValueError(f"Cover of journal issue {slug} needs image_alt for exactly en, ru and zh-Hans")
            for lang in LANGS:
                alt = alts[lang]
                if not isinstance(alt, str) or alt != alt.strip() or not 1 <= len(alt) <= MAX_ALT_CHARS or not _one_line(alt):
                    raise ValueError(f"Invalid image_alt {lang} for journal issue {slug}: 1..{MAX_ALT_CHARS} characters, one line, no outer spaces")
                cover_alt[lang] = alt
        compiled_langs: dict[str, dict] = {}
        for lang in LANGS:
            info = languages[lang]
            rel = info["file"]
            expected = info["sha256"]
            path = root / folder / rel
            if not path.is_file():
                raise ValueError(f"Missing journal file: {path}")
            actual = digest(path)
            if actual != expected:
                raise ValueError(
                    f"Journal file digest mismatch for {path}: expected {expected}, found {actual}"
                )
            text = path.read_text(encoding="utf-8")
            meta, body = parse_front_matter(text)
            for key in ("site", "section", "slug", "date", "lang", "title", "excerpt"):
                if key not in meta:
                    raise ValueError(f"Missing front-matter key {key} in {path}")
            if meta["site"] != "contract.place" or meta["section"] != "journal":
                raise ValueError(f"Unexpected site/section in {path}")
            if meta["slug"] != slug or meta["date"] != date or meta["lang"] != lang:
                raise ValueError(f"Front matter identity mismatch in {path}")
            compiled_langs[lang] = {
                "file": f"{folder}/{rel}",
                "sha256": actual,
                "title": meta["title"],
                "excerpt": meta["excerpt"],
                **({"image_alt": cover_alt[lang]} if cover_alt else {}),
                "html": (render_cover_figure(entry["cover"], cover_alt[lang], meta["title"], lang)
                         if cover_alt else "") + render_body(body, lang),
            }
        issues.append(
            {
                "slug": slug,
                "date": date,
                **({"updated": entry["updated"]} if "updated" in entry else {}),
                **({"cover": entry["cover"]} if "cover" in entry else {}),
                "folder": folder,
                "route": f"journal/{slug}",
                "languages": compiled_langs,
            }
        )
    issues.sort(key=lambda item: item["date"], reverse=True)
    return issues


def main() -> None:
    issues = compile_journal(ROOT)
    json.dump(issues, sys.stdout, ensure_ascii=False, indent=2)
    sys.stdout.write("\n")


if __name__ == "__main__":
    try:
        main()
    except (ValueError, FileNotFoundError, KeyError) as error:
        raise SystemExit(str(error))
