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
from pinned_tree import PinnedPath, require_pin  # noqa: E402


def git(repo: Path, *args: str) -> str:
    env = {**os.environ, "GIT_AUTHOR_NAME": "t", "GIT_AUTHOR_EMAIL": "t@t", "GIT_COMMITTER_NAME": "t", "GIT_COMMITTER_EMAIL": "t@t"}
    return subprocess.run(["git", "-C", str(repo), *args], check=True, capture_output=True, text=True, env=env).stdout.strip()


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
    print("pinned tree: 9 checks passed")


def parse_markdown_file(repo: Path, text: str) -> dict:
    other = repo / "check.md"
    other.write_text(text, encoding="utf-8")
    return parse_markdown(other)


if __name__ == "__main__":
    main()
