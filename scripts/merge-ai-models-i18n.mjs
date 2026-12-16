import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const enPath = path.join(root, "src/messages/en.json");
const snippetPath = path.join(root, "scripts/ai-models-i18n-snippet.json");
const phase2Path = path.join(root, "scripts/ai-models-phase2-i18n.json");

const en = JSON.parse(fs.readFileSync(enPath, "utf8"));
const snippet = JSON.parse(fs.readFileSync(snippetPath, "utf8"));
const phase2 = JSON.parse(fs.readFileSync(phase2Path, "utf8"));

Object.assign(en.sidebar.items, {
  aiModels: "AI Models",
  modelCatalog: "Model Catalog",
  aiPlayground: "Playground",
  myDeployments: "My Deployments",
  aiEndpoints: "API Endpoints",
  aiApiKeys: "API Keys",
  aiUsage: "Usage & Analytics",
  aiBudgets: "Budgets & Limits",
});

Object.assign(en, snippet);
if (en.aiModels && phase2.aiModels) {
  Object.assign(en.aiModels, phase2.aiModels);
}

fs.writeFileSync(enPath, `${JSON.stringify(en, null, 2)}\n`);
