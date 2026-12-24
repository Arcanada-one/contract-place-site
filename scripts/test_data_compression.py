#!/usr/bin/env python3
# SPDX-FileCopyrightText: 2026 Pavel Valentov and Knowledge Contract Arcana contributors
# SPDX-License-Identifier: Apache-2.0
"""The Data Compression section: three languages, six parts, localized benchmark links, served in public/."""
import json
from pathlib import Path
import shutil
import tempfile
import unittest

from build_counting_argument import compile_counting
from build_data_compression import FOLDER, PARTS, compile_section
from check_localization import section_matches

ROOT = Path(__file__).resolve().parents[1]
ADDRESS = {"en": "https://cubrim.com/en/evolution/benchmark", "ru": "https://cubrim.com/ru/evolution/benchmark",
           "zh-Hans": "https://cubrim.com/zh/evolution/benchmark"}


class DataCompression(unittest.TestCase):
    def test_parts_rows_and_links(self):
        pages = compile_section()["pages"]
        for language, page in pages.items():
            self.assertEqual([part["id"] for part in page["parts"]], [key for key, _ in PARTS])
            self.assertEqual(page["parts"][-1]["html"].count("<tr"), 9, language)
            self.assertIn(ADDRESS[language], page["parts"][4]["html"])

    def test_served_pages(self):
        pages = compile_section()["pages"]
        sitemap = (ROOT / "public/sitemap.xml").read_text(encoding="utf-8")
        for language, page in pages.items():
            served = (ROOT / "public" / language / "data-compression/index.html").read_text(encoding="utf-8")
            self.assertIn(f"<title>{page['title']} — contract.place</title>", served)
            self.assertIn(f'content="{page["description"]}"', served)
            for part in page["parts"]:
                self.assertIn(f'<h2 id="{part["id"]}">{part["title"]}</h2>', served)
            self.assertIn(f"https://contract.place/{language}/data-compression/", sitemap)

    def test_localization_audit_binds_the_served_section(self):
        section = compile_section()
        self.assertTrue(section_matches({"data_compression": section, "counting_argument": compile_counting()}, ROOT))
        self.assertFalse(section_matches({}, ROOT))
        changed = json.loads(json.dumps(section))
        changed["pages"]["ru"]["parts"][0]["html"] += "<p>x</p>"
        self.assertFalse(section_matches({"data_compression": changed, "counting_argument": compile_counting()}, ROOT))

    def test_changed_source_is_refused(self):
        folder = Path(tempfile.mkdtemp())
        shutil.copytree(FOLDER, folder, dirs_exist_ok=True)
        with (folder / "ru.md").open("a", encoding="utf-8") as handle:
            handle.write("x\n")
        with self.assertRaisesRegex(ValueError, "hash mismatch"):
            compile_section(folder)


if __name__ == "__main__":
    unittest.main()
