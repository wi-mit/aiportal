import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const locales = ["en", "ar", "es", "de"];

for (const locale of locales) {
  const file = path.join(root, "src", "messages", `${locale}.json`);
  const data = JSON.parse(fs.readFileSync(file, "utf8"));
  const shared = data.aiModels?.shared;
  if (shared?.demoApiKey) {
    shared.apiKeyPanel = shared.demoApiKey;
    delete shared.demoApiKey;
    fs.writeFileSync(file, `${JSON.stringify(data, null, 2)}\n`);
    console.log(`${locale}: demoApiKey -> apiKeyPanel`);
  }
}