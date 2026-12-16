import { hexId, randomHex } from "./deterministic";
import { DATA_SOURCE_TEMPLATES, WORKLOAD_TEMPLATES } from "./templates";
import type {
  ManagedAiDataSource,
  ManagedAiRepository,
  ManagedAiScenario,
  ManagedAiWorkload,
} from "./types";
import { buildDefaultWdfEditable } from "./wdf";

export interface ScanInput {
  repositoryUrl: string;
  branch?: string;
  path?: string;
  token?: string;
  compartmentId: string;
}

export interface ScanResult {
  repository: ManagedAiRepository;
  workloads: ManagedAiWorkload[];
  dataSources: ManagedAiDataSource[];
}

export function isValidRepositoryUrl(value: string): boolean {
  try {
    const url = new URL(value.trim());
    return (url.protocol === "https:" || url.protocol === "http:") && url.pathname.length > 1;
  } catch {
    return false;
  }
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export function repositoryNameFromUrl(value: string): string {
  const url = new URL(value.trim());
  const segment = url.pathname.split("/").filter(Boolean).pop() ?? url.hostname;
  return segment
    .replace(/\.git$/, "")
    .split(/[-_]/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

export function repositoryIdFromUrl(value: string): string {
  const url = new URL(value.trim());
  return `repo-${slugify(`${url.hostname}${url.pathname.replace(/\.git$/, "")}`)}`;
}

function buildScenarios(workloadId: string, templateKey: string): ManagedAiScenario[] {
  const template = WORKLOAD_TEMPLATES.find((item) => item.key === templateKey);
  return (template?.scenarios ?? []).map((scenario) => ({
    id: `${workloadId}--${scenario.key}`,
    name: scenario.name,
    kind: scenario.kind,
    description: scenario.description,
    ingestion: { status: "none" },
    deployment: { status: "none" },
    profiling: { status: "none" },
  }));
}

export interface ScanOptions {
  now?: Date;
  commit?: string;
  /** Workloads already known for this repository: their lifecycle state and edited WDF are kept. */
  existingWorkloads?: ManagedAiWorkload[];
}

/** Mock repository scan. Re-scanning the same URL keeps lifecycle state and WDF edits. */
export function scanRepository(input: ScanInput, options: ScanOptions = {}): ScanResult {
  const now = (options.now ?? new Date()).toISOString();
  const branch = input.branch?.trim() || "main";
  const path = input.path?.trim() || "workloads/";
  const repositoryUrl = input.repositoryUrl.trim();
  const repositoryId = repositoryIdFromUrl(repositoryUrl);
  const existingById = new Map((options.existingWorkloads ?? []).map((w) => [w.id, w]));

  const workloads = WORKLOAD_TEMPLATES.map<ManagedAiWorkload>((template) => {
    const id = `${repositoryId}--${template.key}`;
    const existing = existingById.get(id);
    if (existing) {
      return { ...existing, updatedAt: now };
    }
    return {
      id,
      repositoryId,
      templateKey: template.key,
      name: template.name,
      description: template.description,
      version: template.version,
      versions: template.versions,
      createdAt: now,
      updatedAt: now,
      valid: true,
      wdfPath: `${path.endsWith("/") ? path : `${path}/`}${template.key}/wdf.yaml`,
      wdfEditable: buildDefaultWdfEditable(template.key, { url: repositoryUrl, branch, path }),
      scenarios: buildScenarios(id, template.key),
    };
  });

  const dataSources = DATA_SOURCE_TEMPLATES.map<ManagedAiDataSource>((template) => ({
    id: `${repositoryId}--ds-${template.key}`,
    repositoryId,
    name: template.name,
    kind: template.kind,
    dsdfPath: `${path.endsWith("/") ? path : `${path}/`}data-sources/${template.key}.dsdf.yaml`,
    status: "connected",
    usedBy: template.usedBy,
  }));

  return {
    dataSources,
    repository: {
      id: repositoryId,
      name: repositoryNameFromUrl(repositoryUrl),
      url: repositoryUrl,
      branch,
      path,
      compartmentId: input.compartmentId,
      hasToken: Boolean(input.token?.trim()),
      commit: options.commit ?? randomHex(7),
      scannedAt: now,
      workloadIds: workloads.map((w) => w.id),
    },
    workloads,
  };
}

export function seedCommit(seed: string): string {
  return hexId(seed, 7);
}
