import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
  "src",
  "components",
);

const targetDirs = ["main", "common", "ui"];
const dryRun = process.argv.includes("--dry-run");

const replacements = [
  ["text-sm text-gray-500 dark:text-gray-400", "text-muted-foreground-sm"],
  ["text-xs text-gray-500 dark:text-gray-400", "text-muted-foreground-xs"],
  ["text-gray-500 dark:text-gray-400", "text-muted-foreground"],
];

function walk(dir, files = []) {
  for (const name of fs.readdirSync(dir, { withFileTypes: true })) {
    if (name.isDirectory()) {
      walk(path.join(dir, name.name), files);
    } else if (name.name.endsWith(".tsx") || name.name.endsWith(".ts")) {
      files.push(path.join(dir, name.name));
    }
  }
  return files;
}

let fileCount = 0;
let replaceCount = 0;

for (const sub of targetDirs) {
  const dir = path.join(root, sub);
  if (!fs.existsSync(dir)) continue;

  for (const file of walk(dir)) {
    let content = fs.readFileSync(file, "utf8");
    let changed = false;

    for (const [from, to] of replacements) {
      const parts = content.split(from);
      if (parts.length > 1) {
        const n = parts.length - 1;
        content = parts.join(to);
        replaceCount += n;
        changed = true;
      }
    }

    if (changed) {
      fileCount += 1;
      if (!dryRun) {
        fs.writeFileSync(file, content, "utf8");
      }
      console.log(`${dryRun ? "[dry-run] " : ""}${path.relative(root, file)}`);
    }
  }
}

console.log(
  `\n${dryRun ? "Would update" : "Updated"} ${fileCount} file(s), ${replaceCount} replacement(s).`,
);