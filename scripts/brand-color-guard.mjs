import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "src");
const skipDirs = new Set(["icons"]);

const forbidden =
  /\b(text|bg|border|ring|fill|stroke|from|to|via)-(red|green|blue|sky|amber|orange|yellow|emerald|teal|violet|indigo|fuchsia|pink|rose|lime|slate|zinc|stone|neutral)-/;

function walk(dir, files = []) {
  for (const name of fs.readdirSync(dir, { withFileTypes: true })) {
    if (name.isDirectory()) {
      if (skipDirs.has(name.name)) continue;
      walk(path.join(dir, name.name), files);
    } else if (/\.(tsx?|css)$/.test(name.name)) {
      files.push(path.join(dir, name.name));
    }
  }
  return files;
}

const legacyHex =
  /#(?:062[cC]79|7592[Ff]{2})(?![0-9a-fA-F])/;

const skipLegacyFiles = new Set([
  path.normalize("lib/brand-kit.ts"),
  path.normalize("lib/brand-colors.ts"),
]);

const violations = [];
const legacyViolations = [];

for (const file of walk(root)) {
  const rel = path.relative(root, file);
  const lines = fs.readFileSync(file, "utf8").split(/\r?\n/);
  lines.forEach((line, i) => {
    if (forbidden.test(line)) {
      violations.push(`${rel}:${i + 1}: ${line.trim()}`);
    }
    if (
      /\.(tsx?)$/.test(file) &&
      !skipLegacyFiles.has(rel) &&
      !file.includes(`${path.sep}globals.css`) &&
      legacyHex.test(line)
    ) {
      legacyViolations.push(`${rel}:${i + 1}: ${line.trim()}`);
    }
  });
}

if (violations.length > 0) {
  console.error("Forbidden non-brand color utilities found:\n");
  violations.forEach((v) => console.error(v));
  process.exit(1);
}

if (legacyViolations.length > 0) {
  console.error("Legacy off-kit hex in src (use brand-kit / brand-colors):\n");
  legacyViolations.forEach((v) => console.error(v));
  process.exit(1);
}

console.log("brand-color-guard: OK");