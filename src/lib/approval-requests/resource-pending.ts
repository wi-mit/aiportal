import { SEED_DEPLOYMENTS } from "@/components/main/ai-models/deployments/mock/seed-deployments";
import { AI_DEPLOYMENT_STORAGE_KEYS } from "@/components/main/ai-models/deployments/lib/storage";
import type { ModelDeploymentRecord } from "@/components/main/ai-models/deployments/mock/types";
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
  readJsonStorage as readFileSystemJson,
  writeJsonStorage as writeFileSystemJson,
} from "@/components/main/storage/file-systems/lib/persistence";
import { SEED_FILE_SYSTEMS } from "@/components/main/storage/file-systems/mock/seed";
import type { FileSystemRecord } from "@/components/main/storage/file-systems/mock/types";
import {
  readJsonStorage,
  STORAGE_KEYS,
  writeJsonStorage,
} from "@/components/main/infrastructure/gpu-instances/lib/storage";
import { normalizeMlJobsList } from "@/components/main/infrastructure/ml-service/lib/merge-ml-jobs";
import {
  readMlJobsFromStorage,
  writeMlJobsToStorage,
} from "@/components/main/infrastructure/ml-service/lib/storage";
import type { MlJobRecord } from "@/components/main/infrastructure/ml-service/mock/types";
import type {
  ApprovalResourceKind,
  ResourcePendingApproval,
} from "./types";

function notifyResourceUpdate(kind: ApprovalResourceKind) {
  if (typeof window === "undefined") {
    return;
  }
  if (kind === "gpu_instance") {
    window.dispatchEvent(
      new CustomEvent("gpu-instances-storage", { detail: STORAGE_KEYS.instances }),
    );
  } else if (kind === "compute_instance") {
    window.dispatchEvent(
      new CustomEvent("compute-instances-storage", {
        detail: COMPUTE_STORAGE_KEYS.instances,
      }),
    );
  } else if (kind === "file_system") {
    window.dispatchEvent(new CustomEvent("file-systems-storage"));
  } else if (kind === "ml_job") {
    window.dispatchEvent(new CustomEvent("ml-service-storage"));
  } else {
    window.dispatchEvent(
      new CustomEvent("platform-resources-updated", { detail: { kind } }),
    );
  }
}

function loadFileSystems(): FileSystemRecord[] {
  return readFileSystemJson<FileSystemRecord[]>(
    FILE_SYSTEM_STORAGE_KEYS.fileSystems,
    SEED_FILE_SYSTEMS,
  );
}

function persistFileSystems(fileSystems: FileSystemRecord[]) {
  writeFileSystemJson(FILE_SYSTEM_STORAGE_KEYS.fileSystems, fileSystems);
  notifyResourceUpdate("file_system");
}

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

function loadMlJobs(): MlJobRecord[] {
  return normalizeMlJobsList(readMlJobsFromStorage<unknown>(null));
}

export function setResourcePendingApproval(
  kind: ApprovalResourceKind,
  resourceId: string,
  pending: ResourcePendingApproval | null,
): void {
  if (kind === "compute_instance") {
    const next = loadComputeInstances().map((row) =>
      row.id === resourceId
        ? {
            ...row,
            pendingApproval: pending ?? undefined,
            updatedAt: new Date().toISOString(),
          }
        : row,
    );
    writeJsonStorage(COMPUTE_STORAGE_KEYS.instances, next, { notify: true });
  } else if (kind === "gpu_instance") {
    const next = loadGpuInstances().map((row) =>
      row.id === resourceId
        ? {
            ...row,
            pendingApproval: pending ?? undefined,
            updatedAt: new Date().toISOString(),
          }
        : row,
    );
    writeJsonStorage(STORAGE_KEYS.instances, next, { notify: true });
  } else if (kind === "notebook") {
    const next = loadNotebooks().map((row) =>
      row.id === resourceId
        ? {
            ...row,
            pendingApproval: pending ?? undefined,
            updatedAt: new Date().toISOString(),
          }
        : row,
    );
    writeJsonStorage(NOTEBOOK_STORAGE_KEYS.records, next);
    notifyResourceUpdate("notebook");
  } else if (kind === "file_system") {
    const next = loadFileSystems().map((row) =>
      row.id === resourceId
        ? {
            ...row,
            pendingApproval: pending ?? undefined,
            updatedAt: new Date().toISOString(),
          }
        : row,
    );
    persistFileSystems(next);
  } else if (kind === "ml_job") {
    const next = loadMlJobs().map((row) =>
      row.id === resourceId
        ? {
            ...row,
            pendingApproval: pending ?? undefined,
          }
        : row,
    );
    writeMlJobsToStorage(next);
    notifyResourceUpdate("ml_job");
  } else {
    const next = loadDeployments().map((row) =>
      row.id === resourceId
        ? {
            ...row,
            pendingApproval: pending ?? undefined,
          }
        : row,
    );
    writeJsonStorage(AI_DEPLOYMENT_STORAGE_KEYS.deployments, next);
    notifyResourceUpdate("deployment");
  }
}

export function getResourcePendingFromStorage(
  kind: ApprovalResourceKind,
  resourceId: string,
): ResourcePendingApproval | undefined {
  if (kind === "compute_instance") {
    return loadComputeInstances().find((r) => r.id === resourceId)?.pendingApproval;
  }
  if (kind === "gpu_instance") {
    return loadGpuInstances().find((r) => r.id === resourceId)?.pendingApproval;
  }
  if (kind === "notebook") {
    return loadNotebooks().find((r) => r.id === resourceId)?.pendingApproval;
  }
  if (kind === "file_system") {
    return loadFileSystems().find((r) => r.id === resourceId)?.pendingApproval;
  }
  if (kind === "ml_job") {
    return loadMlJobs().find((r) => r.id === resourceId)?.pendingApproval;
  }
  return loadDeployments().find((r) => r.id === resourceId)?.pendingApproval;
}