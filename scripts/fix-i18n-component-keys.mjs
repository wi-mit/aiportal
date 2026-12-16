import fs from "node:fs";
import path from "node:path";

const reps = [
  ['t("demoBadge")', 't("previewBadge")'],
  ['t("fastDemoActive")', 't("fastProvisioningActive")'],
  ['t("demoNotice")', 't("serviceNotice")'],
  ['t("lifecycleDemo")', 't("lifecycleNote")'],
];

function walk(d, acc = []) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory() && !["node_modules", ".next"].includes(e.name)) walk(p, acc);
    else if (/\.tsx?$/.test(e.name)) acc.push(p);
  }
  return acc;
}

for (const f of walk("src/components")) {
  let t = fs.readFileSync(f, "utf8");
  let n = t;
  for (const [a, b] of reps) n = n.split(a).join(b);
  if (n !== t) fs.writeFileSync(f, n);
}
console.log("done");