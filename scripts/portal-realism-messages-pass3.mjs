import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const locales = ["en", "ar", "es", "de"];

const VALUE_REPLACERS = [
  [/this is a demo reply/gi, "this is an automated reply"],
  [/demo organization/gi, "organization"],
  [/The demo includes/g, "Your tenant includes"],
  [/The demo signs/g, "Sign-in completes"],
  [/demo estimate/gi, "usage estimate"],
  [/Faster demo mode/gi, "Accelerated provisioning"],
  [/fastDemoActive/g, "fastProvisioningActive"],
  [/Browse demo jobs/gi, "Browse training jobs"],
  [/provisioned automatically \(demo\)/gi, "provisioned automatically"],
  [/demoBadge/g, "previewBadge"],
  [/Generate demo API key/g, "Generate API key"],
  [/Regenerate demo API key/g, "Regenerate API key"],
  [/Revoke demo key/g, "Revoke API key"],
  [/Use a demo API key/g, "Use an API key"],
  [/Enter a demo API key/g, "Enter an API key"],
  [/demo API key/gi, "API key"],
  [/demo key/gi, "key"],
  [/Notebook lifecycle actions are demo state only\./g, "Notebook lifecycle actions follow your compartment policy."],
  [/local demo/gi, "managed runtime"],
  [/CPU demo/gi, "CPU execution"],
  [/lifecycle \(demo\)/gi, "lifecycle"],
  [/JupyterLab demo runtime/g, "JupyterLab runtime"],
  [/Jupyter demo URL/g, "JupyterLab URL"],
  [/connected demo runtime/g, "connected runtime"],
  [/Connected demo:/g, "Connected runtime:"],
  [/are simulated for the customer portal/g, "reflect current resource state in the portal"],
  [/Machine Learning is in early access\. Browse demo jobs/g, "Machine Learning is in early access. Browse jobs"],
  [/\"demo\": \"Compartment inventory\"/g, '"inventory": "Compartment inventory"'],
  [/demo reply/gi, "automated reply"],
  [/in a live tenant\. For now/g, "in production. For this session"],
  [/demo-mode/gi, "preview"],
  [/demo-grade/gi, "managed"],
  [/demoNotice/g, "serviceNotice"],
  [/demoNote/g, "serviceNote"],
  [/demoMetrics/g, "sampleMetrics"],
  [/demoPlanNotice/g, "planNotice"],
  [/demoKeysHint/g, "keysHint"],
  [/demoAccessLimit/g, "accessLimit"],
  [/demoStatistics/g, "usageFootnote"],
  [/demoTest/g, "playgroundTest"],
  [/demoTiming/g, "provisioningPace"],
  [/lifecycleDemo/g, "lifecycleNote"],
  [/gpuDemo/g, "gpuStatus"],
  [/executionReal/g, "executionMode"],
  [/devSetupHint/g, "setupHint"],
  [/uploadDemo/g, "uploadSample"],
  [/promoVipProvisioning/g, "promoAcceleratedProvisioning"],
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
    for (let [k, v] of Object.entries(obj)) {
      for (const [re, rep] of VALUE_REPLACERS) {
        const next = k.replace(re, rep);
        if (next !== k) {
          k = next;
          break;
        }
      }
      out[k] = transform(v);
    }
    return out;
  }
  return obj;
}

for (const locale of locales) {
  const file = path.join(root, "src", "messages", `${locale}.json`);
  fs.writeFileSync(file, `${JSON.stringify(transform(JSON.parse(fs.readFileSync(file, "utf8"))), null, 2)}\n`);
  console.log(locale);
}