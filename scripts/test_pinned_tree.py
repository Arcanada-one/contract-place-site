#!/usr/bin/env python3
# SPDX-FileCopyrightText: 2026 Pavel Valentov and Knowledge Contract Arcana contributors
# SPDX-License-Identifier: Apache-2.0
"""PinnedPath reads one pinned commit from the object store and never the working tree (C163 build route)."""
from __future__ import annotations

import os
from pathlib import Path
import subprocess
import sys
import tempfile

sys.path.insert(0, str(Path(__file__).resolve().parent))
from build_publication import inside, parse_markdown  # noqa: E402
import pinned_tree  # noqa: E402
from pinned_tree import PinnedPath, require_pin  # noqa: E402


def git(repo: Path, *args: str, input: str | None = None) -> str:
    # Plain git, as a caller would run it: drop an inherited GIT_NO_REPLACE_OBJECTS so the replacement control case
    # holds on a hardened runner too (DEVIL-Arcana 4177a5cd nit).
    env = {**{k: v for k, v in os.environ.items() if k != "GIT_NO_REPLACE_OBJECTS"}, "GIT_AUTHOR_NAME": "t", "GIT_AUTHOR_EMAIL": "t@t", "GIT_COMMITTER_NAME": "t", "GIT_COMMITTER_EMAIL": "t@t"}
    return subprocess.run(["git", "-C", str(repo), *args], check=True, capture_output=True, text=True, env=env, input=input).stdout.strip()


def main() -> None:
    with tempfile.TemporaryDirectory() as tmp:
        repo = Path(tmp)
        git(repo, "init", "-q")
        (repo / "docs").mkdir()
        (repo / "docs/a.md").write_text("# Pinned\n\nText.\n", encoding="utf-8")
        git(repo, "add", "-A"); git(repo, "commit", "-qm", "pin")
        pin = git(repo, "rev-parse", "HEAD")
        (repo / "docs/a.md").write_text("# Moved on\n", encoding="utf-8")
        (repo / "docs/new.md").write_text("untracked\n", encoding="utf-8")
        git(repo, "add", "-A"); git(repo, "commit", "-qm", "later")
        (repo / "docs/a.md").write_text("# Dirty working tree\n", encoding="utf-8")

        root = PinnedPath.root(repo, pin)
        a = inside(root, "docs/a.md")
        assert a.read_text() == "# Pinned\n\nText.\n", "reads the pin, not HEAD or the working tree"
        assert a.is_file() and (root / "docs").is_dir() and not (root / "docs/new.md").exists()
        assert a.blob() == git(repo, "rev-parse", f"{pin}:docs/a.md")
        assert parse_markdown(a) == parse_markdown_file(repo, a.read_text())
        assert os.fspath(root) == str(repo.resolve()) and git(Path(os.fspath(root)), "cat-file", "-t", pin) == "commit"
        for escape in ("../outside.md", "docs/../../x"):
            try:
                inside(root, escape)
            except ValueError:
                pass
            else:
                raise AssertionError(f"escape accepted: {escape}")
        try:
            os.fspath(a)
        except TypeError:
            pass
        else:
            raise AssertionError("a pinned blob must refuse filesystem access")
        require_pin(root, pin, "Source")
        try:
            require_pin(root, "0" * 40, "Source")
        except ValueError:
            pass
        else:
            raise AssertionError("a different pin was accepted")
        try:
            PinnedPath.root(repo, "f" * 40)
        except ValueError:
            pass
        else:
            raise AssertionError("a missing pin object was accepted")
        # DEVIL-Arcana 89f5883a: replacement objects must not substitute pinned bytes.
        evil = git(repo, "hash-object", "-w", "--stdin", input="EVIL\n")
        git(repo, "replace", a.blob(), evil)
        assert git(repo, "show", f"{pin}:docs/a.md") == "EVIL", "control: plain git honours the replacement"
        assert PinnedPath.root(repo, pin).__truediv__("docs/a.md").read_text() == "# Pinned\n\nText.\n", "blob replacement ignored"
        git(repo, "replace", "-d", a.blob())
        git(repo, "replace", pin, git(repo, "rev-parse", "HEAD"))
        assert PinnedPath.root(repo, pin).__truediv__("docs/a.md").read_text() == "# Pinned\n\nText.\n", "commit replacement ignored"
        git(repo, "replace", "-d", pin)
        for short in (pin[:4], pin[:39], pin.upper()):
            try:
                PinnedPath.root(repo, short)
            except ValueError:
                pass
            else:
                raise AssertionError(f"a non-canonical pin was accepted: {short}")
        tampered = PinnedPath.root(repo, pin)
        original = pinned_tree._git
        pinned_tree._git = lambda r, *args: original(r, *args) + (b"x" if args[:2] == ("cat-file", "blob") else b"")
        try:
            (tampered / "docs/a.md").read_bytes()
        except ValueError:
            pass
        else:
            raise AssertionError("bytes that do not hash to the tree entry were accepted")
        finally:
            pinned_tree._git = original
    print("pinned tree: 14 checks passed")


def parse_markdown_file(repo: Path, text: str) -> dict:
    other = repo / "check.md"
    other.write_text(text, encoding="utf-8")
    return parse_markdown(other)


if __name__ == "__main__":
    main()
