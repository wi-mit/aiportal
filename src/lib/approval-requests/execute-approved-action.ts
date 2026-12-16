import { SEED_DEPLOYMENTS, SEED_ENDPOINTS } from "@/components/main/ai-models/deployments/mock/seed-deployments";
import { AI_DEPLOYMENT_STORAGE_KEYS } from "@/components/main/ai-models/deployments/lib/storage";
import type { ModelDeploymentRecord } from "@/components/main/ai-models/deployments/mock/types";
import type { DeploymentRateLimitPolicy } from "@/components/main/ai-models/lib/rate-limit-types";
import { normalizeNotebookRecords } from "@/components/main/ai-models/notebooks/lib/migrate";
import { NOTEBOOK_STORAGE_KEYS } from "@/components/main/ai-models/notebooks/lib/storage";
import type { NotebookRecord } from "@/components/main/ai-models/notebooks/mock/types";
import { COMPUTE_STORAGE_KEYS } from "@/components/main/compute/lib/storage";
import { SEED_COMPUTE_INSTANCES } from "@/components/main/compute/mock/seed-instances";
import type { ComputeInstanceRecord } from "@/components/main/compute/mock/types";
import { SEED_GPU_INSTANCES } from "@/components/main/infrastructure/gpu-instances/mock/seed-instances";
import type { GpuInstanceRecord } from "@/components/main/infrastructure/gpu-instances/mock/types";
import {
  FILE_SYSTEM_STORAGE_KEYS,
  readJsonStorage as readFsJson,
  writeJsonStorage as writeFsJson,
} from "@/components/main/storage/file-systems/lib/persistence";
import {
  SEED_EXPORTS,
  SEED_FILE_SYSTEMS,
} from "@/components/main/storage/file-systems/mock/seed";
import type {
  FileSystemExportRecord,
  FileSystemRecord,
} from "@/components/main/storage/file-systems/mock/types";
import {
  readJsonStorage,
  removeStorageKey,
  STORAGE_KEYS,
  writeJsonStorage,
} from "@/components/main/infrastructure/gpu-instances/lib/storage";
import { normalizeMlJobsList } from "@/components/main/infrastructure/ml-service/lib/merge-ml-jobs";
import {
  readMlJobsFromStorage,
  writeMlJobsToStorage,
} from "@/components/main/infrastructure/ml-service/lib/storage";
import type { MlJobRecord } from "@/components/main/infrastructure/ml-service/mock/types";
import type { ApprovalAction, ApprovalResourceKind } from "./types";
import { setResourcePendingApproval } from "./resource-pending";

function loadComputeInstances(): ComputeInstanceRecord[] {
  const raw = readJsonStorage<unknown>(COMPUTE_STORAGE_KEYS.instances, null);
  if (Array.isArray(raw) && raw.length) {
    return raw as ComputeInstanceRecord[];
  }
  return SEED_COMPUTE_INSTANCES;
}

function loadGpuInstances(): GpuInstanceRecord[] {
  const raw = readJsonStorage<unknown>(STORAGE_KEYS.instances, null);
  if (Array.isArray(raw) && raw.length) {
    return raw as GpuInstanceRecord[];
  }
  return SEED_GPU_INSTANCES;
}

function loadNotebooks(): NotebookRecord[] {
  const raw = readJsonStorage<unknown>(NOTEBOOK_STORAGE_KEYS.records, null);
  if (raw) {
    return normalizeNotebookRecords(raw);
  }
  return [];
}

function loadDeployments(): ModelDeploymentRecord[] {
  return readJsonStorage<ModelDeploymentRecord[]>(
    AI_DEPLOYMENT_STORAGE_KEYS.deployments,
    SEED_DEPLOYMENTS,
  );
}

function loadFileSystems(): FileSystemRecord[] {
  return readFsJson<FileSystemRecord[]>(
    FILE_SYSTEM_STORAGE_KEYS.fileSystems,
    SEED_FILE_SYSTEMS,
  );
}

function loadFileSystemExports(): FileSystemExportRecord[] {
  return readFsJson<FileSystemExportRecord[]>(
    FILE_SYSTEM_STORAGE_KEYS.exports,
    SEED_EXPORTS,
  );
}

function loadMlJobs(): MlJobRecord[] {
  return normalizeMlJobsList(readMlJobsFromStorage<unknown>(null));
}

const ML_STOPPABLE = new Set<MlJobRecord["status"]>(["queued", "preparing", "running"]);

export function executeApprovedAction(
  kind: ApprovalResourceKind,
  resourceId: string,
  action: ApprovalAction,
): boolean {
  if (kind === "compute_instance") {
    const instances = loadComputeInstances();
    const target = instances.find((i) => i.id === resourceId);
    if (!target) {
      return false;
    }
    if (action === "stop") {
      const next = instances.map((row) =>
        row.id === resourceId
          ? {
              ...row,
              lifecycleStatus: "STOPPED" as const,
              pendingApproval: undefined,
              updatedAt: new Date().toISOString(),
            }
          : row,
      );
      writeJsonStorage(COMPUTE_STORAGE_KEYS.instances, next, { notify: true });
    } else {
      const next = instances.filter((row) => row.id !== resourceId);
      writeJsonStorage(COMPUTE_STORAGE_KEYS.instances, next, { notify: true });
    }
    return true;
  }

  if (kind === "gpu_instance") {
    const instances = loadGpuInstances();
    const target = instances.find((i) => i.id === resourceId);
    if (!target) {
      return false;
    }
    if (action === "stop") {
      const next = instances.map((row) =>
        row.id === resourceId
          ? {
              ...row,
              status: "stopped" as const,
              pendingApproval: undefined,
              lifecycleBusy: false,
              updatedAt: new Date().toISOString(),
            }
          : row,
      );
      writeJsonStorage(STORAGE_KEYS.instances, next, { notify: true });
    } else {
      const next = instances.filter((row) => row.id !== resourceId);
      writeJsonStorage(STORAGE_KEYS.instances, next, { notify: true });
      removeStorageKey(`${STORAGE_KEYS.provisioningPrefix}${resourceId}`, { notify: true });
    }
    return true;
  }

  if (kind === "file_system") {
    const fileSystems = loadFileSystems();
    const target = fileSystems.find((f) => f.id === resourceId);
    if (!target || target.sourceProvider === "national_hypercloud") {
      return false;
    }
    if (action === "stop") {
      const ts = new Date().toISOString();
      const next = fileSystems.map((row) =>
        row.id === resourceId
          ? {
              ...row,
              lifecycleStatus: "FAILED" as const,
              pendingApproval: undefined,
              provisioning: row.provisioning
                ? { ...row.provisioning, failed: true, failureMessage: "Cancelled after approval." }
                : undefined,
              activity: [
                {
                  id: `evt-${row.id}-cancel-${Date.now()}`,
                  timestamp: ts,
                  summary: "Provisioning cancelled",
                  detail: "Stop request was approved.",
                },
                ...row.activity,
              ],
              updatedAt: ts,
            }
          : row,
      );
      writeFsJson(FILE_SYSTEM_STORAGE_KEYS.fileSystems, next);
      writeFsJson(
        `${FILE_SYSTEM_STORAGE_KEYS.provisioningPrefix}${resourceId}`,
        null,
      );
    } else {
      if (target.resourceLock === "delete" || target.resourceLock === "full") {
        return false;
      }
      writeFsJson(
        FILE_SYSTEM_STORAGE_KEYS.fileSystems,
        fileSystems.filter((f) => f.id !== resourceId),
      );
      writeFsJson(
        FILE_SYSTEM_STORAGE_KEYS.exports,
        loadFileSystemExports().filter((e) => e.fileSystemId !== resourceId),
      );
      writeFsJson(`${FILE_SYSTEM_STORAGE_KEYS.provisioningPrefix}${resourceId}`, null);
    }
    window.dispatchEvent(new CustomEvent("file-systems-storage"));
    return true;
  }

  if (kind === "notebook") {
    const notebooks = loadNotebooks();
    if (!notebooks.some((n) => n.id === resourceId)) {
      return false;
    }
    if (action === "stop") {
      const next = notebooks.map((row) =>
        row.id === resourceId
          ? {
              ...row,
              status: "stopped" as const,
              workspaceReadiness: "unavailable" as const,
              pendingApproval: undefined,
              updatedAt: new Date().toISOString(),
            }
          : row,
      );
      writeJsonStorage(NOTEBOOK_STORAGE_KEYS.records, next);
    } else {
      const next = notebooks.filter((row) => row.id !== resourceId);
      writeJsonStorage(NOTEBOOK_STORAGE_KEYS.records, next);
    }
    window.dispatchEvent(
      new CustomEvent("platform-resources-updated", { detail: { kind: "notebook" } }),
    );
    return true;
  }

  if (kind === "ml_job") {
    const jobs = loadMlJobs();
    const target = jobs.find((j) => j.id === resourceId);
    if (!target) {
      return false;
    }
    if (action === "stop") {
      if (!ML_STOPPABLE.has(target.status)) {
        return false;
      }
      const ts = new Date().toISOString();
      const next = jobs.map((row) =>
        row.id === resourceId
          ? {
              ...row,
              status: "stopped" as const,
              completedAt: row.completedAt ?? ts,
              pendingApproval: undefined,
              activity: [
                {
                  id: `evt-${row.id}-stop-${Date.now()}`,
                  timestamp: ts,
                  type: "stopped",
                  summary: "Job stopped after approval",
                },
                ...row.activity,
              ],
            }
          : row,
      );
      writeMlJobsToStorage(next);
    } else {
      const next = jobs.filter((row) => row.id !== resourceId);
      writeMlJobsToStorage(next);
    }
    window.dispatchEvent(new CustomEvent("ml-service-storage"));
    setResourcePendingApproval("ml_job", resourceId, null);
    return true;
  }

  const deployments = loadDeployments();
  if (!deployments.some((d) => d.id === resourceId)) {
    return false;
  }
  if (action === "stop") {
    const next = deployments.map((row) =>
      row.id === resourceId
        ? { ...row, status: "stopped" as const, pendingApproval: undefined }
        : row,
    );
    writeJsonStorage(AI_DEPLOYMENT_STORAGE_KEYS.deployments, next);
  } else {
    const endpoints = readJsonStorage(AI_DEPLOYMENT_STORAGE_KEYS.endpoints, SEED_ENDPOINTS);
    const policies = readJsonStorage<DeploymentRateLimitPolicy[]>(
      AI_DEPLOYMENT_STORAGE_KEYS.rateLimitPolicies,
      [],
    );
    writeJsonStorage(
      AI_DEPLOYMENT_STORAGE_KEYS.deployments,
      deployments.filter((d) => d.id !== resourceId),
    );
    writeJsonStorage(
      AI_DEPLOYMENT_STORAGE_KEYS.endpoints,
      endpoints.filter((e) => e.deploymentId !== resourceId),
    );
    writeJsonStorage(
      AI_DEPLOYMENT_STORAGE_KEYS.rateLimitPolicies,
      policies.filter((p) => p.deploymentId !== resourceId),
    );
  }
  window.dispatchEvent(
    new CustomEvent("platform-resources-updated", { detail: { kind: "deployment" } }),
  );
  return true;
}