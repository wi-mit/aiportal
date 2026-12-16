import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const enPath = path.join(root, "src/messages/en.json");
const snippetPath = path.join(root, "scripts/gpu-instances-i18n-snippet.json");

const en = JSON.parse(readFileSync(enPath, "utf8"));
const snippet = JSON.parse(readFileSync(snippetPath, "utf8"));
en.sidebar.items.gpuInstances = "GPU Instances";
Object.assign(en, snippet);
writeFileSync(enPath, `${JSON.stringify(en, null, 2)}\n`);
