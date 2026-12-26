#!/usr/bin/env python3
# SPDX-FileCopyrightText: 2026 Pavel Valentov and Knowledge Contract Arcana contributors
# SPDX-License-Identifier: Apache-2.0
"""Offline static verification for CF-01 cover lightbox, localized alt/figcaption, contrast, and forced-colors."""
from __future__ import annotations

import html
import json
from pathlib import Path
import re
import unittest

from check_pre_contrast import contrast_ratio, effective_colors, load_rules, parse_color, theme_vars

ROOT = Path(__file__).resolve().parents[1]
MANIFEST = ROOT / "src" / "content" / "journal" / "manifest.json"
PUBLIC = ROOT / "public"
LANGS = ("en", "ru", "zh-Hans")


def load_covered_issues() -> list[dict]:
    data = json.loads(MANIFEST.read_text(encoding="utf-8"))
    return [issue for issue in data["issues"] if issue.get("cover")]


class CoverLightboxStaticTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        cls.covered = load_covered_issues()
        assert cls.covered, "expected at least one covered journal issue in manifest.json"

    def test_dialog_cover_lightbox_present_in_template_and_journal_pages(self) -> None:
        for rel in (
            "src/site/index.html",
            "public/en/journal/index.html",
            "public/ru/journal/index.html",
            "public/zh-Hans/journal/index.html",
        ):
            text = (ROOT / rel).read_text(encoding="utf-8")
            with self.subTest(path=rel):
                m = re.search(r'<dialog\b[^>]*\bid="cover-lightbox"[^>]*>', text)
                self.assertIsNotNone(m, f"{rel}: missing <dialog id=\"cover-lightbox\">")
                tag = m.group(0)
                self.assertIn('aria-modal="true"', tag)
                self.assertIn('aria-labelledby="lightbox-title"', tag)
                self.assertIn('aria-describedby="lightbox-caption"', tag)

    def test_journal_index_thumbnails_expose_localized_image_alt_and_lightbox_attrs(self) -> None:
        for lang in LANGS:
            index_html = (PUBLIC / lang / "journal" / "index.html").read_text(encoding="utf-8")
            with self.subTest(lang=lang):
                self.assertIn('class="journal-entry journal-entry-legacy"', index_html)
                for issue in self.covered:
                    cover = issue["cover"]
                    alt_esc = html.escape(issue["image_alt"][lang], quote=True)
                    prefix = f'<a class="journal-thumb" href="/assets/{cover}"'
                    self.assertEqual(index_html.count(prefix), 1)
                    block_re = re.compile(
                        re.escape(prefix) + r'([\s\S]*?)</a>',
                    )
                    m = block_re.search(index_html)
                    self.assertIsNotNone(m, f"{lang}/{issue['slug']}: thumbnail anchor missing")
                    block = m.group(0)
                    self.assertIn("data-lightbox-trigger", block)
                    self.assertIn(f'data-lightbox-src="/assets/{cover}"', block)
                    self.assertIn(f'data-lightbox-alt="{alt_esc}"', block)
                    self.assertIn(f'alt="{alt_esc}"', block)
                    self.assertNotIn('alt=""', block)
                    self.assertRegex(block, r'aria-label="[^"]*' + re.escape(alt_esc) + r'[^"]*"')
                    self.assertIn('class="cover-expand-badge"', block)

    def test_covered_journal_articles_have_lightbox_trigger_and_localized_figcaption(self) -> None:
        for issue in self.covered:
            cover = issue["cover"]
            slug = issue["slug"]
            for lang in LANGS:
                page_html = (PUBLIC / lang / "journal" / slug / "index.html").read_text(encoding="utf-8")
                alt_esc = html.escape(issue["image_alt"][lang], quote=True)
                with self.subTest(slug=slug, lang=lang):
                    fig_m = re.search(
                        r'<figure\s+class="journal-cover-figure">([\s\S]*?)</figure>',
                        page_html,
                    )
                    self.assertIsNotNone(fig_m, f"{slug}/{lang}: missing <figure class=\"journal-cover-figure\">")
                    fig = fig_m.group(1)
                    self.assertIn('class="journal-cover-trigger"', fig)
                    self.assertIn(f'href="/assets/{cover}"', fig)
                    self.assertIn("data-lightbox-trigger", fig)
                    self.assertIn(f'data-lightbox-src="/assets/{cover}"', fig)
                    self.assertIn(f'alt="{alt_esc}"', fig)
                    cap_m = re.search(r"<figcaption>([\s\S]*?)</figcaption>", fig)
                    self.assertIsNotNone(cap_m, f"{slug}/{lang}: missing <figcaption>")
                    self.assertIn(alt_esc, cap_m.group(1))

    def test_css_tokens_borders_brand_forced_colors_and_cjk(self) -> None:
        for rel in ("src/site/style.css", "public/style.css"):
            css = (ROOT / rel).read_text(encoding="utf-8")
            with self.subTest(stylesheet=rel):
                themes = theme_vars(css)
                for theme_name in ("light", "dark"):
                    v = themes[theme_name]
                    self.assertIn("--line-strong", v, f"{rel} ({theme_name}): missing --line-strong")
                    strong_rgb = parse_color(v["--line-strong"])
                    self.assertIsNotNone(strong_rgb)
                    for bg_var in ("--bg", "--surface", "--subtle"):
                        bg_rgb = parse_color(v[bg_var])
                        self.assertIsNotNone(bg_rgb)
                        ratio = contrast_ratio(strong_rgb, bg_rgb)
                        self.assertGreaterEqual(
                            ratio,
                            3.0,
                            f"{rel} ({theme_name}): --line-strong on {bg_var} = {ratio:.2f} < 3.0",
                        )

                # Interactive borders use --line-strong
                for sel in (
                    r"\.button-quiet\s*\{[^}]*border[^}]*var\(--line-strong\)",
                    r"\.journal-thumb\s*\{[^}]*border[^}]*var\(--line-strong\)",
                    r"\.search-input\s*\{[^}]*border[^}]*var\(--line-strong\)",
                    r"\.filter-button\s*\{[^}]*border[^}]*var\(--line-strong\)",
                ):
                    self.assertRegex(css, sel, f"{rel}: missing --line-strong border rule matching {sel}")

                # .brand-v2 >= 44x44px and never shrunk below 44px
                self.assertRegex(css, r"\.brand-v2\s*\{[^}]*min-width:\s*44px")
                self.assertRegex(css, r"\.brand-v2\s*\{[^}]*min-height:\s*44px")
                self.assertNotRegex(css, r"\.brand-v2\s*\{[^}]*min-width:\s*28px")

                # Desktop nav flex-shrink: 0 and real border-bottom on current nav item
                self.assertRegex(css, r"\.nav-item[^{]*\{[^}]*flex-shrink:\s*0")
                self.assertRegex(css, r"\.nav-item\[aria-current=\"?page\"?\]\s*\{[^}]*border-bottom-color:")

                # Forced colors coverage
                fc_blocks = re.findall(r"@media\s*\(\s*forced-colors\s*:\s*active\s*\)\s*\{((?:[^{}]|\{[^{}]*\})*)\}", css)
                fc_text = "\n".join(fc_blocks)
                self.assertTrue(fc_text, f"{rel}: missing @media (forced-colors: active)")
                for needle in (".cover-lightbox", ".button-quiet", ".journal-thumb", ".nav-item[aria-current"):
                    self.assertIn(needle, fc_text, f"{rel}: forced-colors missing {needle}")

                # Pure-CSS lightbox zoom states
                self.assertIn('.lightbox-stage[data-zoom="1.5"]', css)
                self.assertIn('.lightbox-stage[data-zoom="2"]', css)

                # CJK :lang(zh) and journal-body overflow-wrap
                self.assertIn(":lang(zh)", css)
                self.assertRegex(css, r"\.journal-body\s+p[^{]*\{[^}]*overflow-wrap:\s*anywhere")

    def test_journal_body_pre_contrast_in_light_and_dark_themes(self) -> None:
        css = (PUBLIC / "style.css").read_text(encoding="utf-8")
        rules = load_rules(css)
        themes = theme_vars(css)
        synthetic_pre = {"classes": set(), "ancestors": {"journal-body", "reading"}, "index": 0}
        for theme_name, vars_map in themes.items():
            fg, bg, color_val, bg_val = effective_colors(rules, synthetic_pre, theme_name, vars_map)
            ratio = contrast_ratio(fg, bg)
            with self.subTest(theme=theme_name):
                self.assertGreaterEqual(
                    ratio,
                    4.5,
                    f".journal-body pre contrast in {theme_name} is {ratio:.2f} < 4.5 (color={color_val}, bg={bg_val})",
                )

    def test_dialog_focus_and_backdrop_guard_and_consent_aria_modal(self) -> None:
        app_js = (ROOT / "src" / "site" / "app.js").read_text(encoding="utf-8")
        self.assertIn("new WeakMap()", app_js)
        self.assertIn("e.detail>0", app_js.replace(" ", ""))
        self.assertIn("openLightbox", app_js)
        analytics_js = (ROOT / "src" / "site" / "analytics.js").read_text(encoding="utf-8")
        self.assertIn("setAttribute('aria-modal','false')", analytics_js.replace(" ", ""))

    def test_renditions_source_link_lang_and_five_state_css(self) -> None:
        rend_js = (ROOT / "src" / "renditions" / "renditions.js").read_text(encoding="utf-8")
        self.assertNotIn('hreflang="en" lang="en">\' + esc(LABELS.sourceText[locale])', rend_js)
        self.assertIn('hreflang="en" lang="\' + locale + \'">\' + esc(LABELS.sourceText[locale])', rend_js)
        rend_css = (ROOT / "src" / "renditions" / "renditions.css").read_text(encoding="utf-8")
        for state in ("partially-reviewed", "unreviewed", "stale", "missing"):
            self.assertIn(f'data-state="{state}"', rend_css)
        self.assertIn(".rendition-review-original summary", rend_css)


if __name__ == "__main__":
    unittest.main()
