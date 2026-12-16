import { DEFAULT_PARENT_PROJECT_REF } from "../mock/seed";
import type { NotebookProject } from "../mock/types";

function emptyRecord(value: unknown): Record<string, string> {
  if (value && typeof value === "object" && !Array.isArray(value)) {
    const out: Record<string, string> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (typeof v === "string") {
        out[k] = v;
      }
    }
    return out;
  }
  return {};
}

export function normalizeNotebookProject(raw: unknown): NotebookProject | null {
  if (!raw || typeof raw !== "object") {
    return null;
  }
  const r = raw as Record<string, unknown>;
  const workspaceName =
    typeof r.workspaceName === "string"
      ? r.workspaceName.trim()
      : typeof r.name === "string" && /^[a-z0-9-]+$/.test(r.name.trim())
        ? r.name.trim()
        : "";
  if (!workspaceName || typeof r.id !== "string") {
    return null;
  }
  const legacyName = typeof r.name === "string" ? r.name.trim() : undefined;
  const displayName =
    typeof r.displayName === "string"
      ? r.displayName.trim() || undefined
      : legacyName && legacyName !== workspaceName
        ? legacyName
        : undefined;

  return {
    id: r.id,
    workspaceName,
    displayName,
    name: legacyName,
    description: typeof r.description === "string" ? r.description.trim() || undefined : undefined,
    organizationId: typeof r.organizationId === "string" ? r.organizationId : "org-demo",
    workspaceId:
      typeof r.workspaceId === "string" ? r.workspaceId : `ws-${workspaceName.replace(/\//g, "-")}`,
    parentProjectRef:
      typeof r.parentProjectRef === "string"
        ? r.parentProjectRef
        : DEFAULT_PARENT_PROJECT_REF,
    platformWorkspaceRef:
      typeof r.platformWorkspaceRef === "string"
        ? r.platformWorkspaceRef
        : typeof r.rafayWorkspaceRef === "string"
          ? r.rafayWorkspaceRef
          : undefined,
    regionId: typeof r.regionId === "string" ? r.regionId : "aiportal-dso-dubai",
    status: r.status === "archived" ? "archived" : "active",
    labels: emptyRecord(r.labels),
    annotations: emptyRecord(r.annotations),
    source: r.source === "rafay" || r.source === "platform" ? "platform" : "mock",
    createdAt: typeof r.createdAt === "string" ? r.createdAt : new Date().toISOString(),
    updatedAt: typeof r.updatedAt === "string" ? r.updatedAt : new Date().toISOString(),
  };
}

export function migrateProjectsList(raw: unknown): NotebookProject[] {
  if (!Array.isArray(raw)) {
    return [];
  }
  const out: NotebookProject[] = [];
  for (const item of raw) {
    const normalized = normalizeNotebookProject(item);
    if (normalized) {
      out.push(normalized);
    }
  }
  return out;
}