import {
  GPU_OFFERINGS,
  IMAGE_VERSIONS,
  MOCK_REGIONS,
  OS_IMAGES,
  STORAGE_TYPES,
  SUBNET_OPTIONS,
  VPC_OPTIONS,
} from "../mock/catalog";
import type { GpuInstanceFormSchema } from "./schema";
import type { WorkloadType } from "../mock/types";
import {
  getRegionOfferingView,
  getSupportedAllocationTypes,
  getComputePresets,
} from "./gpu-configuration";
import { sanitizeEnvironmentAfterInfrastructureChange } from "./environment-configuration";
import { sanitizeNetworkAfterRegionChange } from "./network-configuration";

export function getRegionLabel(regionId: string) {
  return MOCK_REGIONS.find((r) => r.id === regionId)?.label ?? regionId;
}

export function getOfferingsForRegion(regionId: string) {
  return GPU_OFFERINGS.filter((o) => o.regionIds.includes(regionId));
}

export function getOffering(offeringId: string) {
  return GPU_OFFERINGS.find((o) => o.id === offeringId);
}

export function getImagesForGpu(offeringId: string, category: "os" | "ai") {
  return OS_IMAGES.filter(
    (img) => img.category === category && img.gpuOfferingIds.includes(offeringId),
  );
}

export function getImageVersions(imageId: string) {
  return IMAGE_VERSIONS[imageId] ?? [];
}

export function getVpcForRegion(regionId: string) {
  return VPC_OPTIONS.filter((v) => v.regionIds.includes(regionId));
}

export function getSubnets(vpcId: string, regionId: string) {
  return SUBNET_OPTIONS.filter((s) => s.vpcId === vpcId && s.regionId === regionId);
}

export function getStorageType(id: string) {
  return STORAGE_TYPES.find((s) => s.id === id);
}

export function recommendOfferingForWorkload(
  workload: WorkloadType | "",
  regionId: string,
): string | undefined {
  if (!workload || !regionId) {
    return undefined;
  }
  const candidates = getOfferingsForRegion(regionId).filter(
    (o) => getRegionOfferingView(o, regionId).selectable,
  );
  const match = candidates.find((o) => o.recommendedWorkload.includes(workload));
  return match?.id ?? candidates[0]?.id;
}

export function isGpuValidForRegion(gpuOfferingId: string, regionId: string) {
  const offering = getOffering(gpuOfferingId);
  if (!offering) {
    return false;
  }
  return getRegionOfferingView(offering, regionId).selectable;
}

export function sanitizeAfterRegionChange(
  form: GpuInstanceFormSchema,
): Partial<GpuInstanceFormSchema> {
  const patch: Partial<GpuInstanceFormSchema> = {};
  if (form.gpuOfferingId && !isGpuValidForRegion(form.gpuOfferingId, form.regionId)) {
    patch.gpuOfferingId = "";
    patch.gpuQuantity = 1;
    patch.computeProfileId = "";
    patch.allocationType = "ON_DEMAND";
    patch.reservationId = "";
    patch.preemptibleAcknowledged = false;
    patch.imageId = "";
    patch.imageVersion = "";
    patch.vpcId = "";
    patch.subnetId = "";
  } else if (form.gpuOfferingId) {
    const offering = getOffering(form.gpuOfferingId);
    if (offering) {
      const allocTypes = getSupportedAllocationTypes(offering);
      if (!allocTypes.includes(form.allocationType)) {
        patch.allocationType = "ON_DEMAND";
        patch.reservationId = "";
        patch.preemptibleAcknowledged = false;
      }
      const presets = getComputePresets(
        form.gpuOfferingId,
        form.gpuQuantity,
        form.regionId,
        patch.allocationType ?? form.allocationType,
      );
      if (!presets.some((p) => p.id === form.computeProfileId)) {
        patch.computeProfileId = presets[0]?.id ?? "";
      }
    }
  }
  Object.assign(
    patch,
    sanitizeNetworkAfterRegionChange({ ...form, ...patch }),
  );
  Object.assign(patch, sanitizeEnvironmentAfterInfrastructureChange({ ...form, ...patch }));
  return patch;
}

export function totalVramGb(
  form: Pick<GpuInstanceFormSchema, "gpuOfferingId" | "gpuQuantity">,
) {
  const offering = getOffering(form.gpuOfferingId);
  if (!offering) {
    return 0;
  }
  return offering.vramGb * form.gpuQuantity;
}
