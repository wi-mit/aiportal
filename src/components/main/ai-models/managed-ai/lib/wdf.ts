import type { ManagedAiRepository, ManagedAiWorkload } from "./types";

export interface WdfTag {
  key: string;
  value: string;
}

export type WdfValidationError = "empty" | "tabs";

/** Read-only header of the WDF. Changing it means editing the original file in the repository. */
export function buildWdfLocked(workload: ManagedAiWorkload): string {
  return [
    "apiVersion: wdf.hyperai.aiportal/v1",
    "kind: WorkloadDefinition",
    "metadata:",
    `  name: ${workload.templateKey}`,
    `  description: ${workload.description}`,
    `  version: ${workload.version}`,
  ].join("\n");
}

export function buildDefaultWdfEditable(
  templateKey: string,
  repository: Pick<ManagedAiRepository, "url" | "branch" | "path">,
): string {
  const basePath = repository.path.endsWith("/") ? repository.path : `${repository.path}/`;
  return [
    "tags:",
    "  env: production",
    "  team: hyperai",
    "  offering: managed-ai",
    "workload:",
    "  source:",
    "    git:",
    `      repoUrl: ${repository.url}`,
    `      ref: ${repository.branch}`,
    `      path: ${basePath}${templateKey}`,
    "security:",
    "  policies:",
    "    secretsInEnvAllowed: true",
    "scenarios:",
    "  - name: native",
    "    target: hyperai-default",
    "  - name: local-dev",
    "    target: hyperai-dev",
  ].join("\n");
}

/** Tags are set and maintained in the WDF (the top-level `tags:` block). */
export function parseWdfTags(editable: string): WdfTag[] {
  const lines = editable.split(/\r?\n/);
  const start = lines.findIndex((line) => /^tags:\s*$/.test(line));
  if (start === -1) {
    return [];
  }
  const tags: WdfTag[] = [];
  for (let i = start + 1; i < lines.length; i += 1) {
    const line = lines[i];
    if (!/^\s+/.test(line)) {
      break;
    }
    const match = /^\s+([\w./-]+):\s*(.*)$/.exec(line);
    if (match) {
      tags.push({ key: match[1], value: match[2].trim() });
    }
  }
  return tags;
}

export function validateWdfEditable(editable: string): WdfValidationError | null {
  if (!editable.trim()) {
    return "empty";
  }
  if (/\t/.test(editable)) {
    return "tabs";
  }
  return null;
}
