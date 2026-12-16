import { STORAGE_TYPES } from "../mock/catalog";
import {
  MOCK_EXISTING_VOLUMES,
  PROTECTED_MOUNT_PATHS,
  STORAGE_PLAN_META,
} from "../mock/storage-catalog";
import { getMinimumBootDiskGb } from "./environment-configuration";
import type { GpuInstanceFormSchema } from "./schema";

export function suggestBootDiskName(instanceName: string): string {
  const base = instanceName.trim() || "gpu-instance";
  return `${base}-boot`;
}

export function getStoragePlansForRegion(regionId: string) {
  if (!regionId) {
    return [];
  }
  return STORAGE_TYPES.filter((plan) => {
    const regions = plan.regionIds ?? STORAGE_PLAN_META[plan.id]?.regionIds ?? [];
    return regions.includes(regionId) && plan.available !== false;
  });
}

export function getStoragePlan(planId: string) {
  return STORAGE_TYPES.find((p) => p.id === planId);
}

export function getEligibleExistingVolumes(form: GpuInstanceFormSchema) {
  return MOCK_EXISTING_VOLUMES.filter(
    (v) =>
      v.organizationId === form.organizationId &&
      v.regionId === form.regionId &&
      v.status === "available" &&
      (!form.projectId || v.projectId === form.projectId),
  );
}

export function totalProvisionedBlockGb(form: GpuInstanceFormSchema): number {
  let total = form.imageId ? form.bootDiskSizeGb : 0;
  for (const vol of form.additionalVolumes) {
    total += vol.sizeGb || 0;
  }
  return total;
}

export function additionalVolumeCapacityGb(form: GpuInstanceFormSchema): number {
  return form.additionalVolumes.reduce((sum, v) => sum + (v.sizeGb || 0), 0);
}

function isValidMountPath(path: string): boolean {
  if (!path.trim()) {
    return true;
  }
  if (!path.startsWith("/")) {
    return false;
  }
  return !PROTECTED_MOUNT_PATHS.includes(path.replace(/\/+$/, "") || "/");
}

export interface StorageStepValidationIssue {
  field: keyof GpuInstanceFormSchema | "additionalVolumes";
  message: string;
}

export function validateBootDiskSize(
  form: GpuInstanceFormSchema,
): StorageStepValidationIssue | null {
  if (!form.imageId) {
    return {
      field: "bootDiskSizeGb",
      message: "Complete Environment configuration before setting up storage.",
    };
  }
  const plan = getStoragePlan(form.bootDiskTypeId);
  const imageMin = getMinimumBootDiskGb(form) ?? 0;
  const min = Math.max(plan?.minBootGb ?? 1, imageMin);
  const max = plan?.maxBootGb ?? 10_000;
  if (form.bootDiskSizeGb < min) {
    return {
      field: "bootDiskSizeGb",
      message: `This environment requires a boot disk of at least ${min} GB.`,
    };
  }
  if (form.bootDiskSizeGb > max) {
    return {
      field: "bootDiskSizeGb",
      message: `Boot disk cannot exceed ${max} GB for the selected storage type.`,
    };
  }
  const increment = plan?.sizeIncrementGb ?? 1;
  if (form.bootDiskSizeGb % increment !== 0) {
    return {
      field: "bootDiskSizeGb",
      message: `Boot disk size must be in increments of ${increment} GB.`,
    };
  }
  return null;
}

export function validateStorageStep(form: GpuInstanceFormSchema): StorageStepValidationIssue[] {
  const issues: StorageStepValidationIssue[] = [];

  if (!form.environmentImageId || !form.imageId) {
    issues.push({
      field: "bootDiskSizeGb",
      message: "Complete Environment configuration before setting up storage.",
    });
    return issues;
  }

  if (!form.bootDiskTypeId) {
    issues.push({
      field: "bootDiskTypeId",
      message: "Select a boot disk storage type.",
    });
  } else {
    const plan = getStoragePlan(form.bootDiskTypeId);
    const regional = plan?.regionIds?.includes(form.regionId);
    if (plan && regional === false) {
      issues.push({
        field: "bootDiskTypeId",
        message: "Selected storage type is not available in this region.",
      });
    }
  }

  const bootIssue = validateBootDiskSize(form);
  if (bootIssue) {
    issues.push(bootIssue);
  }

  if (form.additionalVolumes.length > 0 || form.additionalStorageEnabled) {
    const names = new Set<string>();
    const mounts = new Set<string>();
    for (const vol of form.additionalVolumes) {
      if (vol.source === "EXISTING") {
        if (!vol.existingVolumeId) {
          issues.push({
            field: "additionalVolumes",
            message: "Select an existing volume to attach.",
          });
          continue;
        }
        const exists = getEligibleExistingVolumes(form).some(
          (e) => e.id === vol.existingVolumeId,
        );
        if (!exists) {
          issues.push({
            field: "additionalVolumes",
            message: "Selected existing volume is not eligible in this region.",
          });
        }
        continue;
      }
      if (!vol.name.trim()) {
        issues.push({
          field: "additionalVolumes",
          message: "Each new volume requires a name.",
        });
        break;
      }
      if (names.has(vol.name.trim().toLowerCase())) {
        issues.push({
          field: "additionalVolumes",
          message: `Duplicate volume name: ${vol.name}`,
        });
        break;
      }
      names.add(vol.name.trim().toLowerCase());
      const volPlan = getStoragePlan(vol.storageTypeId);
      if (!volPlan) {
        issues.push({
          field: "additionalVolumes",
          message: "Select a storage type for each additional volume.",
        });
        break;
      }
      if (vol.sizeGb < 50) {
        issues.push({
          field: "additionalVolumes",
          message: "Additional volumes must be at least 50 GB.",
        });
        break;
      }
      if (vol.sizeGb > volPlan.maxBootGb) {
        issues.push({
          field: "additionalVolumes",
          message: `${vol.name} exceeds the maximum size for this storage type.`,
        });
        break;
      }
      const mount = vol.mountPath?.trim();
      if (mount) {
        if (!isValidMountPath(mount)) {
          issues.push({
            field: "additionalVolumes",
            message: `Invalid or protected mount path: ${mount}`,
          });
          break;
        }
        if (mounts.has(mount)) {
          issues.push({
            field: "additionalVolumes",
            message: `Duplicate mount path: ${mount}`,
          });
          break;
        }
        mounts.add(mount);
      }
    }
  }

  if (form.snapshotsEnabled && !form.snapshotFrequency) {
    issues.push({
      field: "snapshotFrequency",
      message: "Select a backup policy.",
    });
  }

  return issues;
}

export function estimateStorageHourly(form: GpuInstanceFormSchema): number | null {
  if (!form.imageId) {
    return null;
  }
  let hourly = 0;
  const bootPlan = getStoragePlan(form.bootDiskTypeId);
  if (bootPlan?.demoHourlyPerGb != null && form.bootDiskSizeGb > 0) {
    hourly += form.bootDiskSizeGb * bootPlan.demoHourlyPerGb;
  }
  for (const vol of form.additionalVolumes) {
    const plan = getStoragePlan(vol.storageTypeId);
    if (plan?.demoHourlyPerGb != null && vol.sizeGb > 0) {
      hourly += vol.sizeGb * plan.demoHourlyPerGb;
    }
  }
  return hourly > 0 ? hourly : bootPlan?.demoHourlyPerGb != null ? 0 : null;
}