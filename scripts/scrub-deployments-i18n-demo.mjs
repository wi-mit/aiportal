import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const locales = ["en", "ar", "es", "de"];

const REPLACERS = [
  [/demo deployment/gi, "deployment"],
  [/Demo deployment/g, "Deployment"],
  [/demo provisioning/gi, "provisioning"],
  [/demo flow/gi, "API key flow"],
  [/coding demo/gi, "coding preview"],
  [/demo events/gi, "service events"],
  [/demo configuration/gi, "configuration"],
  [/ \(demo\)/g, ""],
  [/ \(demo\./g, " ("],
  [/Out AED \{rate\}\/M \(demo\)/g, "Out AED {rate}/M"],
  [/demo deployment terms/gi, "deployment terms"],
  [/Launch demo provisioning/gi, "Launch provisioning"],
  [/Custom domain \(demo\)/g, "Custom domain"],
  [/Map API keys to users, groups, roles, or attributes \(demo\)/g, "Map API keys to users, groups, roles, or attributes"],
  [/Enable scoped rate limits for this deployment \(demo configuration\)/g, "Enable scoped rate limits for this deployment"],
  [/Remove demo deployment/gi, "Remove deployment"],
  [/This removes the demo deployment/gi, "This removes the deployment"],
  [/failed during demo provisioning/gi, "failed during provisioning"],
  [/api key demo flow/gi, "API key flow"],
];

function walkStrings(obj) {
  if (typeof obj === "string") {
    let s = obj;
    for (const [re, rep] of REPLACERS) s = s.replace(re, rep);
    return s;
  }
  if (Array.isArray(obj)) return obj.map(walkStrings);
  if (obj && typeof obj === "object") {
    const out = {};
    for (const [k, v] of Object.entries(obj)) {
      out[k] = walkStrings(v);
    }
    return out;
  }
  return obj;
}

for (const locale of locales) {
  const file = path.join(root, "src", "messages", `${locale}.json`);
  const data = JSON.parse(fs.readFileSync(file, "utf8"));
  if (data.aiModels?.deployments) {
    data.aiModels.deployments = walkStrings(data.aiModels.deployments);
  }
  if (data.aiModels?.shared?.apiKeyPanel) {
    data.aiModels.shared.apiKeyPanel = walkStrings(data.aiModels.shared.apiKeyPanel);
  }
  fs.writeFileSync(file, `${JSON.stringify(data, null, 2)}\n`);
  console.log(locale);
}