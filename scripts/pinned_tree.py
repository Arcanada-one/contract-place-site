#!/usr/bin/env python3
# SPDX-FileCopyrightText: 2026 Pavel Valentov and Knowledge Contract Arcana contributors
# SPDX-License-Identifier: Apache-2.0
"""Read a pinned knowledge-contract commit straight from the git object store.

A ``PinnedPath`` stands in for the ``pathlib.Path`` of a clean checkout of one commit: the build modules join, resolve,
test and read it exactly as they do a checkout, but every byte comes from ``git cat-file`` at the pin. No checkout,
worktree, clone or exported tree is needed, so one canonical repository directory can serve every pin (operator order
C163, DEUS-Arcana ruling 5e3eb8a9).

The root renders as the repository directory, so ``cwd=source`` and ``git -C source`` keep working. Any other path
refuses ``os.fspath``: a module that tries to open it as a file fails loudly instead of reading the working tree.
"""
from __future__ import annotations

from hashlib import sha1
import os
import posixpath
import re
import subprocess
from pathlib import Path, PurePosixPath


# Replacement objects (git replace) would let `git cat-file <pin>:<path>` return other bytes while `ls-tree` still
# names the pinned blob; every read ignores them (DEVIL-Arcana 89f5883a, measured on git 2.43.0).
NO_REPLACE = {"GIT_NO_REPLACE_OBJECTS": "1"}


def _git(repo: Path, *args: str) -> bytes:
    result = subprocess.run(["git", "-C", str(repo), *args], capture_output=True, env={**os.environ, **NO_REPLACE})
    if result.returncode:
        raise ValueError(f"git {' '.join(args)} failed: {result.stderr.decode(errors='replace').strip()}")
    return result.stdout


class _Tree:
    def __init__(self, repo: Path, rev: str):
        self.repo, self.rev = repo, rev
        if not re.fullmatch(r"[0-9a-f]{40}", rev):
            raise ValueError(f"A pin must be a full 40-character commit id, found {rev!r}")
        if _git(repo, "cat-file", "-t", rev).strip() != b"commit":
            raise ValueError(f"Pinned commit {rev} is not a commit in {repo}")
        self.files: dict[str, str] = {}
        self.dirs: set[str] = {""}
        for entry in _git(repo, "ls-tree", "-r", "-t", "-z", rev).split(b"\0"):
            if not entry:
                continue
            meta, name = entry.split(b"\t", 1)
            mode, kind, oid = meta.split(b" ")
            path = name.decode("utf-8")
            if kind == b"tree":
                self.dirs.add(path)
            elif kind == b"blob" and mode in (b"100644", b"100755"):
                self.files[path] = oid.decode()
            else:
                raise ValueError(f"Pinned tree {rev} holds unsupported entry {mode.decode()} {kind.decode()} {path}")
        self.cache: dict[str, bytes] = {}

    def read(self, rel: str) -> bytes:
        if rel not in self.files:
            raise FileNotFoundError(f"{self.rev}:{rel}")
        if rel not in self.cache:
            data = _git(self.repo, "cat-file", "blob", self.files[rel])
            if sha1(b"blob %d\0" % len(data) + data).hexdigest() != self.files[rel]:
                raise ValueError(f"Pinned blob {self.rev}:{rel} does not hash to its tree entry {self.files[rel]}")
            self.cache[rel] = data
        return self.cache[rel]


class PinnedPath:
    """A path inside one pinned commit. ``rel`` is normalized; '' is the root; a leading '..' escapes the root."""

    def __init__(self, tree: _Tree, rel: str = ""):
        self._tree, self.rel = tree, rel

    @classmethod
    def root(cls, repo: Path, rev: str) -> "PinnedPath":
        return cls(_Tree(Path(repo).resolve(), rev))

    @property
    def repo(self) -> Path:
        return self._tree.repo

    @property
    def rev(self) -> str:
        return self._tree.rev

    def __truediv__(self, other: object) -> "PinnedPath":
        other = str(other)
        if other.startswith("/"):
            raise ValueError(f"Absolute path inside a pinned tree: {other}")
        joined = posixpath.normpath(posixpath.join(self.rel, other)) if (self.rel or other) else ""
        return PinnedPath(self._tree, "" if joined == "." else joined)

    def resolve(self, strict: bool = False) -> "PinnedPath":
        return self

    def is_relative_to(self, other: object) -> bool:
        if not isinstance(other, PinnedPath) or other._tree is not self._tree or self.rel.split("/")[0] == "..":
            return False
        return other.rel == "" or self.rel == other.rel or self.rel.startswith(other.rel + "/")

    def relative_to(self, other: "PinnedPath") -> PurePosixPath:
        if not self.is_relative_to(other):
            raise ValueError(f"{self} is not inside {other}")
        return PurePosixPath(self.rel[len(other.rel):].lstrip("/") or ".")

    def is_file(self) -> bool:
        return self.rel in self._tree.files

    def is_dir(self) -> bool:
        return self.rel in self._tree.dirs

    def exists(self) -> bool:
        return self.is_file() or self.is_dir()

    def read_bytes(self) -> bytes:
        return self._tree.read(self.rel)

    def read_text(self, encoding: str = "utf-8", errors: str = "strict") -> str:
        return self.read_bytes().decode(encoding, errors)

    @property
    def name(self) -> str:
        return PurePosixPath(self.rel).name

    @property
    def suffix(self) -> str:
        return PurePosixPath(self.rel).suffix

    @property
    def parts(self) -> tuple[str, ...]:
        return PurePosixPath(self.rel).parts

    @property
    def parent(self) -> "PinnedPath":
        return PinnedPath(self._tree, posixpath.dirname(self.rel))

    def as_posix(self) -> str:
        return self.rel

    def blob(self) -> str:
        if not self.is_file():
            raise FileNotFoundError(str(self))
        return self._tree.files[self.rel]

    def __fspath__(self) -> str:
        if self.rel:
            raise TypeError(f"{self} is a pinned git object, not a file; read it with read_bytes()")
        return str(self.repo)

    def __str__(self) -> str:
        return str(self.repo) if not self.rel else f"{self.rev}:{self.rel}"

    def __repr__(self) -> str:
        return f"PinnedPath({self.rev[:12]}:{self.rel or '.'})"

    def __eq__(self, other: object) -> bool:
        return isinstance(other, PinnedPath) and other._tree is self._tree and other.rel == self.rel

    def __hash__(self) -> int:
        return hash((id(self._tree), self.rel))


def require_pin(source: PinnedPath, commit: str, label: str) -> None:
    """A pinned tree replaces the clean-HEAD check: it must name exactly the recorded pin."""
    if source.rev != commit:
        raise ValueError(f"{label} reads pinned commit {source.rev}, expected {commit}")
