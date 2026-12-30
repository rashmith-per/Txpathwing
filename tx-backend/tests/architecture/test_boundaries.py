"""Keeps the layers and contexts apart. Reads the source; needs no database."""

import ast
from pathlib import Path

from django.test import SimpleTestCase

BASE = Path(__file__).resolve().parents[2]
PACKAGES = ("shared", "security", "modules")
INNER = {"domain", "application"}
# Domain and application code may not reach frameworks, adapters or anything that loads them.
OUTER = {"django", "rest_framework", "config", "infrastructure", "interfaces", "models", "public", "container"}
PUBLIC = {"public", "events"}


def imports(path):
    """Every imported name as a list of parts, with relative imports resolved."""
    package = list(path.relative_to(BASE).parts[:-1])
    for node in ast.walk(ast.parse(path.read_text(encoding="utf-8"))):
        if isinstance(node, ast.Import):
            for alias in node.names:
                yield alias.name.split(".")
        elif isinstance(node, ast.ImportFrom):
            base = package[: len(package) - node.level + 1] if node.level else []
            base += node.module.split(".") if node.module else []
            for alias in node.names:
                yield base + [alias.name]


def sources():
    for folder in PACKAGES:
        for path in (BASE / folder).rglob("*.py"):
            parts = path.relative_to(BASE).parts
            if not {"migrations", "tests"} & set(parts):
                yield parts, path


def context(parts):
    """("modules", "hackathon"), ("security",) or ("shared",)."""
    return tuple(parts[:2]) if parts[0] == "modules" else (parts[0],)


class BoundaryTests(SimpleTestCase):
    def assert_clean(self, broken):
        self.assertEqual(sorted(broken), [])

    def test_the_sources_are_found(self):
        self.assertEqual({parts[0] for parts, _ in sources()}, set(PACKAGES))

    def test_contexts_use_only_each_others_public_interfaces(self):
        broken = []
        for parts, path in sources():
            for target in imports(path):
                if target[0] not in ("modules", "security") or context(target) == context(parts):
                    continue
                inside = target[len(context(target)):]
                if not inside or inside[0] not in PUBLIC:
                    broken.append(f"{'/'.join(parts)} imports {'.'.join(target)}")
        self.assert_clean(broken)

    def test_inner_layers_are_pure(self):
        self.assert_clean(
            f"{'/'.join(parts)} imports {'.'.join(target)}"
            for parts, path in sources()
            if INNER & set(parts[:-1])
            for target in imports(path)
            if OUTER & set(target)
        )

    def test_shared_and_security_do_not_depend_on_modules(self):
        self.assert_clean(
            f"{'/'.join(parts)} imports {'.'.join(target)}"
            for parts, path in sources()
            if parts[0] in ("shared", "security")
            for target in imports(path)
            if target[0] == "modules"
        )

    def test_shared_does_not_depend_on_security(self):
        self.assert_clean(
            f"{'/'.join(parts)} imports {'.'.join(target)}"
            for parts, path in sources()
            if parts[0] == "shared"
            for target in imports(path)
            if target[0] == "security"
        )
