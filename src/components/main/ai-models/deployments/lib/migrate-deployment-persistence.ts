import type { ModelDeploymentRecord, ModelEndpointRecord } from "../mock/types";

const PROJECT_ID_REWRITES: Record<string, string> = {
  "GITEX Demo": "GITEX Production",
  "GETEX Demo": "GITEX Production",
  "GETEX Production": "GITEX Production",
};

const WORKSPACE_ID_REWRITES = new Set([
  "proj-gitex-demo",
  "proj-getex-production",
  "proj-GITEX-production",
]);

function rewriteUrl(url: string | undefined): string | undefined {
  if (!url) {
    return url;
  }
  return url
    .replace(/\.rafay-edge\.net/gi, ".hyperai-edge.net")
    .replace(/infer\.demo\.example\.com/gi, "infer.hyperai-edge.net");
}

function rewriteDescription(desc: string | undefined): string | undefined {
  if (!desc) {
    return desc;
  }
  return desc
    .replace(/^Demo inference endpoint/i, "Production inference endpoint")
    .replace(/\bdemo\b/gi, "production")
    .replace(/\s+/g, " ")
    .trim();
}

export function migrateDeploymentRecord(
  record: ModelDeploymentRecord,
): ModelDeploymentRecord {
  let next = { ...record };
  let changed = false;

  if (PROJECT_ID_REWRITES[next.projectId]) {
    next.projectId = PROJECT_ID_REWRITES[next.projectId]!;
    changed = true;
  }
  if (next.workspaceId && WORKSPACE_ID_REWRITES.has(next.workspaceId)) {
    next.workspaceId = "proj-gitex-production";
    changed = true;
  }
  if (next.modelVersion === "flash-demo" || next.modelVersion?.endsWith("-demo")) {
    next.modelVersion = next.modelVersion.replace(/-demo$/i, "") || "flash";
    changed = true;
  }
  const newDesc = rewriteDescription(next.description);
  if (newDesc !== next.description) {
    next.description = newDesc;
    changed = true;
  }
  if (next.securityGroupId === "nsg-inference-demo") {
    next.securityGroupId = "nsg-inference-prod";
    changed = true;
  }
  if (next.organizationId === "org-gitex-001" || next.organizationId === "org-demo-001") {
    next.organizationId = "org-gitex-001";
    changed = true;
  }
  if (next.fqdn) {
    const fqdn = rewriteUrl(next.fqdn);
    if (fqdn !== next.fqdn) {
      next.fqdn = fqdn;
      changed = true;
    }
  }
  if (next.endpoint?.url) {
    const url = rewriteUrl(next.endpoint.url);
    if (url !== next.endpoint.url) {
      next.endpoint = { ...next.endpoint, url: url! };
      changed = true;
    }
  }

  return changed ? next : record;
}

export function migrateEndpointRecord(
  record: ModelEndpointRecord,
): ModelEndpointRecord {
  let next = { ...record };
  let changed = false;

  if (PROJECT_ID_REWRITES[next.projectId]) {
    next.projectId = PROJECT_ID_REWRITES[next.projectId]!;
    changed = true;
  }
  if (next.organizationId === "org-gitex-001" || next.organizationId === "org-demo-001") {
    next.organizationId = "org-gitex-001";
    changed = true;
  }
  const url = rewriteUrl(next.url);
  if (url !== next.url) {
    next.url = url!;
    changed = true;
  }

  return changed ? next : record;
}

export function migrateDeploymentsList(
  input: ModelDeploymentRecord[],
): {
  records: ModelDeploymentRecord[];
  changed: boolean;
} {
  let changed = false;
  const records = input.map((r) => {
    const migrated = migrateDeploymentRecord(r);
    if (migrated !== r) {
      changed = true;
    }
    return migrated;
  });
  return { records, changed };
}

export function migrateEndpointsList(input: ModelEndpointRecord[]): {
  records: ModelEndpointRecord[];
  changed: boolean;
} {
  let changed = false;
  const records = input.map((r) => {
    const migrated = migrateEndpointRecord(r);
    if (migrated !== r) {
      changed = true;
    }
    return migrated;
  });
  return { records, changed };
}