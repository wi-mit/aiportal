import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const locales = ["en", "ar", "es", "de"];

const KEY_RENAMES = [
  ["GITEX Demodmin", "projectAdmin"],
  ["paasGITEX Demodmin", "paasProjectAdmin"],
  ["GITEX Demonalytics", "projectAnalytics"],
];

function renameKeys(obj) {
  if (obj === null || typeof obj !== "object") return obj;
  if (Array.isArray(obj)) return obj.map(renameKeys);
  const out = {};
  for (const [key, value] of Object.entries(obj)) {
    let nextKey = key;
    for (const [from, to] of KEY_RENAMES) {
      if (nextKey === from) nextKey = to;
    }
    if (nextKey === "GITEX Demoria") continue;
    out[nextKey] = renameKeys(value);
  }
  return out;
}

const VALUE_REPLACERS = [
  [/GETEX Demo/g, "GETEX"],
  [/GITEX Demo/g, "GETEX"],
  [/GITEX demo/gi, "GETEX"],
  [/demo_nhai_/g, "gitex_aiportal_"],
  [/docker\/jupyter-demo/g, "your JupyterLab environment"],
  [/\.env\.local\.example/g, "environment configuration"],
  [/Demo Simulation/g, "Inference preview"],
  [/Demo simulation/g, "Provisioning"],
  [/demo simulation/g, "provisioning"],
  [/Simulated assistant/g, "Assistant"],
  [/Simulated usage/g, "Usage"],
  [/simulated playground/gi, "playground"],
  [/Simulated \(/g, ""],
  [/ \(mock deployment\)/g, ""],
  [/mock deployment/gi, "managed deployment"],
  [/Demo only — not live inference/gi, "Session preview"],
  [/Demo only/gi, "Preview"],
  [/not live inference/gi, "inference"],
  [/not verified in this demo/gi, "pending verification"],
  [/in this demo/gi, "in this environment"],
  [/this demo/gi, "this portal"],
  [/for this demo/gi, "for this tenant"],
  [/Dummy GETEX/g, "GETEX"],
  [/Dummy /g, ""],
  [/dummy actions/gi, "restricted actions"],
  [/automatic in this demo/gi, "handled by support automation"],
  [/Simulated responses/g, "Model responses"],
  [/illustrative demo/gi, "standard"],
  [/Illustrative demo/gi, "Standard"],
  [/showcase mode/gi, "preview mode"],
  [/demo-grade/gi, "managed"],
  [/defitech/gi, "du.ae"],
  [/GITEX Demo Network/g, "GETEX private network"],
  [/proj-gitex-demo/g, "proj-getex-production"],
  [/does not call a real Microsoft tenant/g, "uses your organization identity provider"],
  [/bot replies are automatic/gi, "automated replies may be used for common requests"],
  [/Demo metrics/g, "Usage metrics"],
  [/demo deployments/gi, "active deployments"],
  [/demo test/gi, "playground test"],
  [/Demo test/g, "Playground test"],
  [/Generating simulated batch/gi, "Generating batch"],
  [/Simulated speech/gi, "Speech"],
  [/simulated application/gi, "application"],
  [/Simulated test metrics/gi, "Test metrics"],
  [/not cloud telemetry/gi, "from your deployment"],
  [/simulated request history/gi, "request history"],
  [/Simulated error rate/gi, "Error rate"],
  [/Simulated response time/gi, "Response time"],
  [/Simulated latency/gi, "Latency"],
  [/Explore simulated performance/gi, "Monitor performance"],
  [/Inference runtime: Simulated/g, "Inference runtime: Active"],
  [/Endpoint connectivity: Not verified in demo/gi, "Endpoint connectivity: Pending health check"],
  [/customer portal mockup/gi, "customer portal"],
  [/All playground output is simulated[^.]*/gi, "Responses reflect your configured model settings."],
  [/Paste demo_nhai/g, "Paste gitex_aiportal"],
];

function transformStrings(obj) {
  if (typeof obj === "string") {
    let s = obj;
    for (const [re, rep] of VALUE_REPLACERS) {
      s = s.replace(re, rep);
    }
    return s;
  }
  if (Array.isArray(obj)) return obj.map(transformStrings);
  if (obj && typeof obj === "object") {
    const out = {};
    for (const [k, v] of Object.entries(obj)) {
      out[k] = transformStrings(v);
    }
    return out;
  }
  return obj;
}

for (const locale of locales) {
  const file = path.join(root, "src", "messages", `${locale}.json`);
  const raw = JSON.parse(fs.readFileSync(file, "utf8"));
  let next = renameKeys(raw);
  next = transformStrings(next);
  fs.writeFileSync(file, `${JSON.stringify(next, null, 2)}\n`, "utf8");
  console.log(`Updated ${locale}.json`);
}