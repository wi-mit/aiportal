import { getOffering } from "./compatibility";
import type { GpuInstanceRecord } from "../mock/types";

const LEGACY_GPU_OFFERING_IDS: Record<string, string> = {
  "nvidia-l40s": "nvidia-h200-141",
  "nvidia-a100-80": "nvidia-h200-141",
  "nvidia-h100-80": "nvidia-rtx-pro-6000-blackwell",
};

const LEGACY_COMPUTE_PROFILE_IDS: Record<string, string> = {
  "l40s-balanced": "h200-balanced",
  "l40s-compute": "h200-compute",
  "l40s-memory": "h200-compute",
  "a100-balanced": "h200-balanced",
  "a100-compute": "h200-compute",
  "a100-memory": "h200-compute",
  "h100-balanced": "h200-balanced",
  "h100-compute": "rtxpro-compute",
};

const LEGACY_REGION_IDS: Record<string, string> = {
  "uae-north-1": "aiportal-dso-dubai",
  "uae-central-1": "aiportal-dso-dubai",
  "uae-south-1": "aiportal-dso-dubai",
  "du-dso-dubai": "aiportal-dso-dubai",
};

function resolveComputeProfileId(offeringId: string, profileId: string): string {
  const offering = getOffering(offeringId);
  if (!offering?.supportedComputeProfiles.length) {
    return profileId;
  }
  const mapped = LEGACY_COMPUTE_PROFILE_IDS[profileId] ?? profileId;
  if (offering.supportedComputeProfiles.some((p) => p.id === mapped)) {
    return mapped;
  }
  if (offering.supportedComputeProfiles.some((p) => p.id === profileId)) {
    return profileId;
  }
  return offering.supportedComputeProfiles[0]?.id ?? profileId;
}

/** Remap stored instance forms after demo catalog ID changes. */
export function migrateInstanceCatalogRefs(
  record: GpuInstanceRecord,
): { record: GpuInstanceRecord; changed: boolean } {
  const form = { ...record.form };
  let changed = false;

  let gpuOfferingId = form.gpuOfferingId?.trim() ?? "";
  if (!gpuOfferingId || !getOffering(gpuOfferingId)) {
    const legacy = LEGACY_GPU_OFFERING_IDS[gpuOfferingId];
    const next =
      (legacy && getOffering(legacy) ? legacy : undefined) ??
      (getOffering("nvidia-h200-141") ? "nvidia-h200-141" : gpuOfferingId);
    if (next && next !== form.gpuOfferingId) {
      gpuOfferingId = next;
      form.gpuOfferingId = next;
      changed = true;
    }
  } else if (LEGACY_GPU_OFFERING_IDS[gpuOfferingId]) {
    const next = LEGACY_GPU_OFFERING_IDS[gpuOfferingId];
    if (getOffering(next)) {
      form.gpuOfferingId = next;
      gpuOfferingId = next;
      changed = true;
    }
  }

  const nextRegion = LEGACY_REGION_IDS[form.regionId];
  if (nextRegion && nextRegion !== form.regionId) {
    form.regionId = nextRegion;
    changed = true;
  }

  const nextProfile = resolveComputeProfileId(gpuOfferingId, form.computeProfileId);
  if (nextProfile && nextProfile !== form.computeProfileId) {
    form.computeProfileId = nextProfile;
    changed = true;
  }

  if (!changed) {
    return { record, changed: false };
  }

  return {
    record: { ...record, form },
    changed: true,
  };
}