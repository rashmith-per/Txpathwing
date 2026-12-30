/**
 * Guards the modular structure: a feature may only use another feature
 * through the entry points listed below, and code files stay small.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const SRC = path.dirname(fileURLToPath(import.meta.url));
const MAX_LINES = 375;

/** What each feature offers to other features. Add here deliberately. */
const PUBLIC_ENTRY_POINTS = [
  "features/auth/components/Login/Login",
  "features/auth/components/PortalAuth/PortalAuthFlow",
  "features/auth/services/portalAuth/portalStorage",
  "features/marketing/pages/Blog/components/BlogArticles",
  "features/marketing/pages/Careers/OpenPositions",
  "features/student/services/courseCatalogue.data",
  "features/student/services/studentStorage",
];

const codeFiles = readdirSync(SRC, { recursive: true })
  .map((file) => file.replaceAll("\\", "/"))
  .filter((file) => /\.(js|jsx|css)$/.test(file));

const featureOf = (file) => file.match(/^features\/([^/]+)/)?.[1];

const importsOf = (file) =>
  [...readFileSync(path.join(SRC, file), "utf8").matchAll(/(?:\bfrom\s*|\bimport\s*\(?\s*)["'](\.[^"']+)["']/g)].map(
    ([, specifier]) =>
      path.posix.join(path.posix.dirname(file), specifier).replace(/\.(js|jsx)$/, ""),
  );

test("features only reach into each other through public entry points", () => {
  const violations = codeFiles
    .filter(featureOf)
    .flatMap((file) =>
      importsOf(file)
        .filter((target) => featureOf(target) && featureOf(target) !== featureOf(file))
        .filter((target) => !PUBLIC_ENTRY_POINTS.includes(target))
        .map((target) => `${file} -> ${target}`),
    );

  assert.deepEqual(violations, []);
});

test(`no source file is longer than ${MAX_LINES} lines`, () => {
  const tooLong = codeFiles.filter(
    (file) => readFileSync(path.join(SRC, file), "utf8").split("\n").length - 1 > MAX_LINES,
  );

  assert.deepEqual(tooLong, []);
});
