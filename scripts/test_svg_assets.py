#!/usr/bin/env python3
# SPDX-FileCopyrightText: 2026 Pavel Valentov and Knowledge Contract Arcana contributors
# SPDX-License-Identifier: Apache-2.0
"""Every SVG asset must parse as XML and declare a size; no network is used.

A browser shows nothing for an <img> whose SVG is not well-formed, and no other check reads the assets as XML.
"""
from __future__ import annotations

from pathlib import Path
import unittest
import xml.etree.ElementTree as ET

ASSETS = Path(__file__).resolve().parents[1] / "src/site/assets"
NS = 'xmlns="http://www.w3.org/2000/svg"'


def svg_fault(data: bytes) -> str | None:
    """Return why a browser could not show or size this SVG, or None."""
    try:
        root = ET.fromstring(data)
    except ET.ParseError as error:
        return f"not well-formed XML: {error}"
    if root.tag != "{http://www.w3.org/2000/svg}svg":
        return f"root element is {root.tag}, not svg in the SVG namespace"
    if root.get("viewBox") or (root.get("width") and root.get("height")):
        return None
    return "neither viewBox nor width and height"


class SvgAssetTests(unittest.TestCase):
    def test_every_asset_parses_and_has_a_size(self) -> None:
        paths = sorted(ASSETS.rglob("*.svg"))
        self.assertTrue(paths, "no SVG assets found")
        for path in paths:
            with self.subTest(asset=path.name):
                self.assertIsNone(svg_fault(path.read_bytes()))

    def test_broken_examples_are_refused(self) -> None:
        for name, data, expected in (
            ("bare ampersand", f'<svg {NS} viewBox="0 0 1 1"><text>A &</text></svg>', "not well-formed XML"),
            ("no size", f"<svg {NS}/>", "neither viewBox"),
            ("width only", f'<svg {NS} width="1"/>', "neither viewBox"),
            ("no namespace", '<svg viewBox="0 0 1 1"/>', "not svg in the SVG namespace"),
        ):
            with self.subTest(name):
                self.assertIn(expected, svg_fault(data.encode()) or "")

    def test_either_size_form_is_accepted(self) -> None:
        for data in (f'<svg {NS} viewBox="0 0 1 1"/>', f'<svg {NS} width="1" height="1"/>'):
            self.assertIsNone(svg_fault(data.encode()))


if __name__ == "__main__":
    unittest.main()
