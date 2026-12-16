import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");
const LOCALES = ["en", "ar", "de", "es"];

/** Longest-first phrase replacements in JSON string values only. */
const PHRASES = [
  ["My Project / Workspace", "Compartment"],
  ["Project / Workspace", "Compartment"],
  ["Namespace & Workspace", "Namespace & Compartment"],
  ["Workspace Read Only", "Compartment Read Only"],
  ["Workspace Admin", "Compartment Admin"],
  ["Workspace Storage", "Compartment storage"],
  ["Workspace Access", "Compartment access"],
  ["Workspace Connection", "Compartment connection"],
  ["Workspace Readiness", "Compartment readiness"],
  ["Workspace Reference", "Compartment reference"],
  ["Workspace inventory", "Compartment inventory"],
  ["Workspace overview", "Compartment overview"],
  ["Workspace launch", "Compartment launch"],
  ["Workspace URL", "Compartment URL"],
  ["Workspace Name", "Compartment name"],
  ["Workspace ID", "Compartment ID"],
  ["Workspace volume", "Data volume"],
  ["workspace volume", "data volume"],
  ["Create New Workspace", "Create new compartment"],
  ["Create Workspace", "Create compartment"],
  ["Edit Workspace", "Edit compartment"],
  ["Delete Workspace", "Delete compartment"],
  ["No Matching Workspaces", "No matching compartments"],
  ["No Workspaces Yet", "No compartments yet"],
  ["Matching Workspaces", "Matching compartments"],
  ["Preparing Workspace Storage", "Preparing compartment storage"],
  ["Preview Workspace", "Preview compartment"],
  ["Authenticated workspace", "Authenticated compartment"],
  ["Authenticated Workspace", "Authenticated compartment"],
  ["development workspace", "development compartment"],
  ["your development workspace", "your development compartment"],
  ["your workspace", "your compartment"],
  ["this workspace", "this compartment"],
  ["in this workspace", "in this compartment"],
  ["the workspace", "the compartment"],
  ["a workspace", "a compartment"],
  ["Workspace used for", "Compartment used for"],
  ["workspace name is", "compartment name is"],
  ["workspace name", "compartment name"],
  ["Workspace name", "Compartment name"],
  ["workspace settings", "compartment settings"],
  ["workspace records", "compartment records"],
  ["workspace resources", "compartment resources"],
  ["workspace storage", "compartment storage"],
  ["workspace data", "compartment data"],
  ["workspace inventory", "compartment inventory"],
  ["workspace instance", "compartment instance"],
  ["workspace readiness", "compartment readiness"],
  ["workspace context", "compartment context"],
  ["workspace link", "compartment link"],
  ["workspace files", "compartment files"],
  ["Workspace Files", "Compartment files"],
  ["Workspace access", "Compartment access"],
  ["workspace access", "compartment access"],
  ["workspace with", "compartment with"],
  ["workspace and", "compartment and"],
  ["workspace.", "compartment."],
  ["workspace,", "compartment,"],
  ["workspace ", "compartment "],
  ["Workspaces", "Compartments"],
  ["workspaces", "compartments"],
  ["Workspace", "Compartment"],
  ["workspace", "compartment"],
  ["Project / region", "Compartment / region"],
  ["Select workspace", "Select compartment"],
  ["Select a workspace", "Select a compartment"],
  ["Select project", "Select compartment"],
  ["\"Project\"", "\"Compartment\""],
];

function shouldSkipValue(value) {
  if (typeof value !== "string") return true;
  const lower = value.toLowerCase();
  if (lower.includes("tenant") && !lower.includes("compartment")) {
    return true;
  }
  if (value.includes("PAAS projects")) return true;
  if (value.includes("manage all aspects of the organization including users, projects")) {
    return true;
  }
  return false;
}

function transformValue(value) {
  if (shouldSkipValue(value)) return value;
  let out = value;
  for (const [from, to] of PHRASES) {
    if (out.includes(from)) {
      out = out.split(from).join(to);
    }
  }
  if (out === "Project") return "Compartment";
  if (out === "Projects") return "Compartments";
  return out;
}

function walk(node) {
  if (typeof node === "string") return transformValue(node);
  if (Array.isArray(node)) return node.map(walk);
  if (node && typeof node === "object") {
    const next = {};
    for (const [k, v] of Object.entries(node)) {
      next[k] = walk(v);
    }
    return next;
  }
  return node;
}

for (const locale of LOCALES) {
  const file = path.join(ROOT, "src", "messages", `${locale}.json`);
  const raw = fs.readFileSync(file, "utf8");
  const data = JSON.parse(raw);
  const updated = walk(data);
  fs.writeFileSync(file, `${JSON.stringify(updated, null, 2)}\n`, "utf8");
  console.log(`Updated ${locale}.json`);
}