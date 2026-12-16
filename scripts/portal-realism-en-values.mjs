import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const locales = ["en", "ar", "es", "de"];

const VALUE_ONLY = [
  [/"previewBadge": "Demo"/g, '"previewBadge": "Preview"'],
  [/"previewBadge": "Demo Metrics"/g, '"previewBadge": "Metrics"'],
  [/"previewBadge": "Demo data"/g, '"previewBadge": "Usage data"'],
  [/development demo/gi, "managed environment"],
  [/demo lifecycle/gi, "lifecycle"],
  [/demo list/gi, "catalog"],
  [/demo runtime/gi, "runtime"],
  [/demo pricing/gi, "list pricing"],
  [/demo-only/gi, "preview"],
  [/Demo-only/gi, "Preview"],
  [/functional demo/gi, "playground"],
  [/voice demo/gi, "voice preview"],
  [/demo badge/gi, "registry"],
  [/Available \(demo\)/g, "Available"],
  [/demo image/gi, "image"],
  [/demo\):/g, "preview):"],
  [/env:demo/g, "env:production"],
  [/service catalog demo/g, "service catalog"],
  [/no real infrastructure is provisioned/g, "infrastructure provisioning in progress"],
  [/Demo dataset/g, "Sample dataset"],
  [/Demo budget/g, "Budget preview"],
  [/not live billing/g, "updated on refresh"],
  [/notebook-jupyterlab-demo\.md[^"]*/g, "your platform administrator for JupyterLab access."],
  [/Hugging Face model hub \(demo badge\)/g, "registered model catalog"],
  [/mockOnlyNote/g, "optionalNote"],
  [/mockAlt/g, "placeholderAlt"],
];

for (const locale of locales) {
  const file = path.join(root, "src", "messages", `${locale}.json`);
  let text = fs.readFileSync(file, "utf8");
  for (const [re, rep] of VALUE_ONLY) text = text.replace(re, rep);
  fs.writeFileSync(file, text);
  console.log(locale);
}