/**
 * Fail if user-facing message values still contain demo/mock disclaimers.
 * Run: node scripts/portal-copy-gate.mjs
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

const VALUE_PATTERNS = [
  /\bdemo\b/i,
  /\bmock\b/i,
  /\(demo\)/i,
  /\(mock\)/i,
  /illustrative pricing/i,
];

const KEY_ALLOW = new Set([
  "demographic",
  "promoJupyterDemo",
  "demoPrice",
  "demoSimulation",
  "retryDemo",
  "demoTelemetry",
  "demoLabel",
  "demoConnection",
  "demoMode",
  "demoHint",
  "mockLabel",
  "mockWarning",
  "mockReadiness",
  "compartmentMockNote",
  "demoEffectNote",
  "executionLocalDemo",
  "demo",
]);

function scanJson(file) {
  const text = fs.readFileSync(file, "utf8");
  const hits = [];
  const re = /"([^"]+)":\s*"([^"]*)"/g;
  let m;
  while ((m = re.exec(text)) !== null) {
    const key = m[1];
    const value = m[2];
    if (KEY_ALLOW.has(key)) continue;
    if (!VALUE_PATTERNS.some((p) => p.test(value))) continue;
    if (/\bdemographic\b/i.test(key)) continue;
    hits.push({ key, value: value.slice(0, 120) });
  }
  return hits;
}

let failed = false;

for (const locale of ["en", "ar", "es", "de"]) {
  const file = path.join(root, "src", "messages", `${locale}.json`);
  const hits = scanJson(file);
  if (hits.length) {
    failed = true;
    console.error(`\n${path.relative(root, file)}:`);
    for (const h of hits) {
      console.error(`  key "${h.key}": ${h.value}`);
    }
  }
}

if (failed) {
  console.error("\nportal-copy-gate: failed — scrub demo/mock from message values above.");
  process.exit(1);
}
console.log("portal-copy-gate: ok");