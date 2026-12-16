import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const locales = ["en", "ar", "es", "de"];

const VALUE_REPLACERS = [
  [/Demo API Access/g, "API access"],
  [/Demo credential status/g, "Credential status"],
  [/Demo validation is client-side only\. Production requires server-issued credentials and authorization\./g, "Store API keys securely and rotate them according to your security policy."],
  [/Demo API key created/g, "API key created"],
  [/Demo connection/g, "Connection"],
  [/Demo API key/g, "API key"],
  [/Demo key accepted/g, "Key accepted"],
  [/Demo access/g, "Access"],
  [/Demo telemetry/g, "Service telemetry"],
  [/Demo data: repository scan, ingestion, profiling and deployment are simulated in this browser\./g, "Repository scan, ingestion, profiling, and deployment run in your workspace."],
  [/Demo pricing only/g, "List pricing"],
  [/Demo price/g, "Unit price"],
  [/Demo keys hint/gi, "keys hint"],
  [/Demo keys are issued/g, "Keys are issued"],
  [/Demo organization overview/g, "Organization overview"],
  [/Demo sessions/g, "Sessions"],
  [/Demo notification:/g, "Notification:"],
  [/Demo content will appear/g, "Content will appear"],
  [/faster demo mode/g, "faster provisioning"],
  [/simulated pace/g, "standard pace"],
  [/mock configuration \(not live allocation\)/g, "deployment configuration"],
  [/mock error/g, "transient error"],
  [/mock catalog/g, "service catalog"],
  [/mock billing/g, "billing"],
  [/mock storage/g, "storage"],
  [/authorized mock catalog/g, "authorized catalog"],
  [/Phase 1 mock catalog/g, "model catalog"],
  [/Generate \(simulated\)/g, "Generate"],
  [/Analyze \(simulated\)/g, "Analyze"],
  [/Demo mode \(no secret\)/g, "Preview (no secret)"],
  [/simulated for presentations\./g, "for scheduled maintenance windows."],
  [/remain simulated\. Python execution happens only in the linked local JupyterLab demo\./g, "run on managed compute. Python executes in your linked JupyterLab workspace."],
  [/not simulated as API keys/g, "available as API keys"],
  [/— simulated/g, ""],
  [/simulated response/gi, "response"],
  [/Avg\. simulated/g, "Avg."],
  [/Demo test/g, "Playground test"],
  [/table\.demoTest/g, "table.playgroundTest"],
  [/Responses reflect your configured model settings\.\./g, "Responses reflect your configured model settings."],
  [/GETEX Production ·/g, "GETEX ·"],
  [/GETEX Production/g, "GETEX Production"],
];

function transform(obj) {
  if (typeof obj === "string") {
    let s = obj;
    for (const [re, rep] of VALUE_REPLACERS) s = s.replace(re, rep);
    return s;
  }
  if (Array.isArray(obj)) return obj.map(transform);
  if (obj && typeof obj === "object") {
    const out = {};
    for (const [k, v] of Object.entries(obj)) {
      let key = k;
      if (key === "demoTest") key = "playgroundTest";
      if (key === "demoTimingHintFast") key = "fastProvisioningHint";
      if (key === "demoTimingLabel") key = "provisioningPaceLabel";
      if (key === "demoTimingHintStandard") key = "standardProvisioningHint";
      out[key] = transform(v);
    }
    return out;
  }
  return obj;
}

for (const locale of locales) {
  const file = path.join(root, "src", "messages", `${locale}.json`);
  const next = transform(JSON.parse(fs.readFileSync(file, "utf8")));
  fs.writeFileSync(file, `${JSON.stringify(next, null, 2)}\n`, "utf8");
  console.log(locale);
}