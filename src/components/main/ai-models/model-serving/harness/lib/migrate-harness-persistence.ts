import type { HarnessDeploymentRecord } from "../mock/types";

const DEPLOYMENT_ID_REWRITES: Record<string, string> = {
  "har-dep-chat-demo": "har-dep-seed-chat",
};

function rewriteUrl(url: string): string {
  return url
    .replace(/chat\.demo\.nhai\.local/gi, "chat-assist-prod.aiportal.local")
    .replace(/\.demo\.nhai\.local/gi, ".aiportal.local")
    .replace(/\.nhai\.local/gi, ".aiportal.local");
}

function rewriteFqdn(fqdn: string): string {
  return fqdn
    .replace(/^chat\.demo\.nhai\.local$/i, "chat-assist-prod.aiportal.local")
    .replace(/-harness-demo\./gi, "-harness-prod.")
    .replace(/\.demo\.nhai\.local/gi, ".aiportal.local")
    .replace(/\.nhai\.local/gi, ".aiportal.local");
}

function rewriteTags(tags: string[] | undefined): string[] | undefined {
  if (!tags?.length) {
    return tags;
  }
  const next = tags.map((t) =>
    t === "env=demo" ? "env=production" : t.replace(/=demo$/i, "=production"),
  );
  return next.some((t, i) => t !== tags[i]) ? next : tags;
}

export function migrateHarnessDeploymentRecord(
  record: HarnessDeploymentRecord,
): HarnessDeploymentRecord {
  let next = { ...record };
  let changed = false;

  if (DEPLOYMENT_ID_REWRITES[next.id]) {
    next.id = DEPLOYMENT_ID_REWRITES[next.id]!;
    changed = true;
  }

  if (next.fqdn) {
    const fqdn = rewriteFqdn(next.fqdn);
    if (fqdn !== next.fqdn) {
      next.fqdn = fqdn;
      changed = true;
    }
  }

  if (next.endpointUrl) {
    const url = rewriteUrl(next.endpointUrl);
    if (url !== next.endpointUrl) {
      next.endpointUrl = url;
      changed = true;
    }
  }

  const tags = rewriteTags(next.tags);
  if (tags !== next.tags) {
    next.tags = tags;
    changed = true;
  }

  return changed ? next : record;
}

export function migrateHarnessDeploymentsList(input: HarnessDeploymentRecord[]): {
  records: HarnessDeploymentRecord[];
  changed: boolean;
  idMap: Map<string, string>;
} {
  const idMap = new Map<string, string>();
  let changed = false;
  const records = input.map((r) => {
    const migrated = migrateHarnessDeploymentRecord(r);
    if (migrated.id !== r.id) {
      idMap.set(r.id, migrated.id);
    }
    if (migrated !== r) {
      changed = true;
    }
    return migrated;
  });
  return { records, changed, idMap };
}