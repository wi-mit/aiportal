import { GPU_PARTITION_PROFILES } from "../mock/gpu-partition-catalog";
import type { GpuOffering } from "../mock/types";
import type { GpuInstanceFormSchema } from "./schema";
import { getOffering } from "./compatibility";

export function isPartitionModeSupported(
  offering: GpuOffering | undefined,
  regionId: string,
): boolean {
  if (!offering || !regionId) {
    return false;
  }
  if (!offering.allocationModes.includes("PARTITION")) {
    return false;
  }
  if (!offering.available || !offering.regionIds.includes(regionId)) {
    return false;
  }
  return listEligiblePartitionProfiles(offering.id, regionId).length > 0;
}

export function listEligiblePartitionProfiles(gpuOfferingId: string, regionId: string) {
  if (!gpuOfferingId || !regionId) {
    return [];
  }
  return GPU_PARTITION_PROFILES.filter(
    (p) =>
      p.gpuOfferingId === gpuOfferingId &&
      p.regionIds.includes(regionId) &&
      p.availability !== "UNAVAILABLE",
  );
}

export function getPartitionProfileById(id: string) {
  return GPU_PARTITION_PROFILES.find((p) => p.id === id);
}

export function sanitizeGpuAllocationFields(
  form: GpuInstanceFormSchema,
): Partial<GpuInstanceFormSchema> {
  const patch: Partial<GpuInstanceFormSchema> = {};
  const offering = getOffering(form.gpuOfferingId);
  if (!offering || !form.regionId) {
    patch.allocationMode = "FULL_GPU";
    patch.partitionProfileId = "";
    return patch;
  }

  const partitionOk = isPartitionModeSupported(offering, form.regionId);
  if (!partitionOk) {
    if (form.allocationMode !== "FULL_GPU") {
      patch.allocationMode = "FULL_GPU";
    }
    if (form.partitionProfileId) {
      patch.partitionProfileId = "";
    }
    return patch;
  }

  if (form.allocationMode === "FULL_GPU") {
    if (form.partitionProfileId) {
      patch.partitionProfileId = "";
    }
    return patch;
  }

  const profiles = listEligiblePartitionProfiles(form.gpuOfferingId, form.regionId);
  const current = profiles.find((p) => p.id === form.partitionProfileId);
  if (!current) {
    patch.partitionProfileId = profiles[0]?.id ?? "";
    if (!profiles.length) {
      patch.allocationMode = "FULL_GPU";
    }
  }
  return patch;
}

export function advancedGpuCollapsedSubtitle(form: GpuInstanceFormSchema): {
  primary: string;
  secondary: string;
} {
  if (form.allocationMode === "PARTITION" && form.partitionProfileId) {
    const profile = getPartitionProfileById(form.partitionProfileId);
    return {
      primary: "GPU partition",
      secondary: profile?.name ?? "Partition profile",
    };
  }
  return {
    primary: "Full GPU",
    secondary: "Platform-managed topology",
  };
}