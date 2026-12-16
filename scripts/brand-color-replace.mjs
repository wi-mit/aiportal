import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..", "src");
const skipDirs = new Set(["icons"]);

const shadeSteps = ["50", "100", "200", "300", "400", "500", "600", "700", "800", "900", "950"];

const fromTo = [
  ["red", "brand-magenta"],
  ["green", "brand-cyan"],
  ["sky", "brand-cyan"],
  ["amber", "brand-purple"],
  ["orange", "brand-purple"],
  ["yellow", "brand-purple"],
  ["emerald", "brand-cyan"],
  ["teal", "brand-cyan"],
  ["violet", "brand-purple"],
  ["indigo", "brand-purple"],
  ["fuchsia", "brand-magenta"],
  ["pink", "brand-magenta"],
  ["rose", "brand-magenta"],
  ["blue", "brand-cyan"],
];

function buildReplacements() {
  const pairs = [];
  for (const [from, to] of fromTo) {
    for (const s of shadeSteps) {
      const pattern = new RegExp(`\\b${from}-${s}\\b`, "g");
      pairs.push([pattern, `${to}-${s}`]);
    }
  }
  return pairs;
}

const replacements = buildReplacements();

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

let changed = 0;
for (const file of walk(root)) {
  let text = fs.readFileSync(file, "utf8");
  const original = text;
  for (const [re, next] of replacements) {
    text = text.replace(re, next);
  }
  if (text !== original) {
    fs.writeFileSync(file, text);
    changed++;
    console.log("updated", path.relative(root, file));
  }
}
console.log(`Done. ${changed} files updated.`);