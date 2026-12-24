#!/usr/bin/env python3
# SPDX-FileCopyrightText: 2026 Pavel Valentov and Knowledge Contract Arcana contributors
# SPDX-License-Identifier: Apache-2.0
"""The page of the counting argument: three languages, pinned source link, superscripts, served in public/."""
from pathlib import Path
import shutil
import tempfile
import unittest

from build_counting_argument import FOLDER, ROUTE, compile_counting
from check_localization import section_matches

ROOT = Path(__file__).resolve().parents[1]


class CountingArgument(unittest.TestCase):
    def test_pages(self):
        compiled = compile_counting()
        for language, page in compiled["pages"].items():
            self.assertIn(compiled["source_url"], page["html"], language)
            self.assertIn("2<sup>721</sup>", page["html"], language)
            self.assertNotIn("2^", page["html"], language)
            self.assertNotIn("LINK", page["html"], language)

    def test_served_pages(self):
        sitemap = (ROOT / "public/sitemap.xml").read_text(encoding="utf-8")
        for language, page in compile_counting()["pages"].items():
            served = (ROOT / "public" / language / ROUTE / "index.html").read_text(encoding="utf-8")
            self.assertIn(f"<title>{page['title']} — contract.place</title>", served)
            self.assertIn("2<sup>721</sup>", served)
            self.assertIn(f'content="{page["description"]}"', served)
            for other in ("en", "ru", "zh-Hans"):
                self.assertIn(f'href="/{other}/{ROUTE}/"', served, f"{language}: no link to {other}")
            self.assertIn(f"https://contract.place/{language}/{ROUTE}/", sitemap)

    def test_changed_source_is_refused(self):
        folder = Path(tempfile.mkdtemp())
        shutil.copytree(FOLDER, folder, dirs_exist_ok=True)
        with (folder / "ru.md").open("a", encoding="utf-8") as handle:
            handle.write("x\n")
        with self.assertRaisesRegex(ValueError, "hash mismatch"):
            compile_counting(folder)

    def test_audit_refuses_a_missing_or_changed_page(self):
        served = {"counting_argument": compile_counting()}
        data = __import__("json").loads((ROOT / "public/content.js").read_text(encoding="utf-8").split("=", 1)[1].strip().removesuffix(";"))
        self.assertTrue(section_matches(data, ROOT))
        data.pop("counting_argument")
        self.assertFalse(section_matches(data, ROOT))


if __name__ == "__main__":
    unittest.main()
