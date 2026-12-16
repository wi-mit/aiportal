import fs from "fs";
import path from "path";

const roots = ["src/components", "src/layout"];
const skipFiles = new Set([
  path.normalize("src/components/common/theme-toggler.tsx"),
]);

const replacements = [
  [/text-brand-500 dark:text-brand-400/g, "text-brand-emphasis"],
  [/text-brand-600 dark:text-brand-400/g, "text-brand-emphasis-muted"],
  [/text-brand-500 dark:text-brand-300/g, "text-brand-emphasis"],
  [/dark:hover:text-brand-400/g, "dark:hover:text-brand-200"],
  [/dark:text-brand-400(?![-\w])/g, "dark:text-brand-200"],
];

function walk(dir, files = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, files);
    else if (entry.name.endsWith(".tsx") || entry.name.endsWith(".ts")) files.push(full);
  }
  return files;
}

let changed = 0;
for (const root of roots) {
  for (const file of walk(root)) {
    const norm = path.normalize(file);
    if (skipFiles.has(norm)) continue;
    let text = fs.readFileSync(file, "utf8");
    const before = text;
    for (const [re, rep] of replacements) {
      text = text.replace(re, rep);
    }
    if (text !== before) {
      fs.writeFileSync(file, text);
      changed++;
      console.log("updated", path.relative(process.cwd(), file));
    }
  }
}
console.log("files changed:", changed);