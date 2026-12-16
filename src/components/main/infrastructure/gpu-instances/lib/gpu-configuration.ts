import { MOCK_ORG_GPU_QUOTA, MOCK_RESERVATIONS } from "../mock/catalog";
import type {
  AllocationType,
  GpuAvailability,
  GpuComputeProfile,
  GpuOffering,
} from "../mock/types";
import type { GpuInstanceFormSchema } from "./schema";
import { getOffering, getOfferingsForRegion } from "./compatibility";
import { sanitizeEnvironmentAfterInfrastructureChange } from "./environment-configuration";
import {
  getPartitionProfileById,
  isPartitionModeSupported,
  listEligiblePartitionProfiles,
  sanitizeGpuAllocationFields,
} from "./gpu-allocation";

export interface OfferingRegionView {
  offering: GpuOffering;
  availability: GpuAvailability;
  selectable: boolean;
  maxQuantity?: number;
  statusNote?: string;
}

export function getRegionOfferingView(
  offering: GpuOffering,
  regionId: string,
): OfferingRegionView {
  if (!offering.regionIds.includes(regionId)) {
    return {
      offering,
      availability: "UNAVAILABLE",
      selectable: false,
      statusNote: "Not offered in this region (demo catalog).",
    };
  }

  if (!offering.available) {
    return {
      offering,
      availability: offering.comingSoon ? "COMING_SOON" : "UNAVAILABLE",
      selectable: false,
      statusNote:
        offering.availabilityNote ??
        (offering.comingSoon
          ? "This GPU is not yet offered in this region."
          : "Unavailable in the demo catalog for this region."),
    };
  }

  const regional = offering.regionAvailability?.[regionId];
  if (regional?.status === "RESTRICTED") {
    return {
      offering,
      availability: "RESTRICTED",
      selectable: false,
      statusNote: regional.note ?? "Restricted for your organization.",
    };
  }

  if (regional?.status === "LIMITED") {
    return {
      offering,
      availability: "LIMITED",
      selectable: true,
      maxQuantity: regional.maxQuantity,
      statusNote: regional.note,
    };
  }

  if (regional?.status === "UNKNOWN") {
    return {
      offering,
      availability: "UNKNOWN",
      selectable: true,
      statusNote: regional.note ?? "Capacity not confirmed in this demo catalog.",
    };
  }

  return {
    offering,
    availability: regional?.status ?? "AVAILABLE",
    selectable: true,
    maxQuantity: regional?.maxQuantity,
    statusNote: regional?.note,
  };
}

export function listOfferingsForRegion(regionId: string): OfferingRegionView[] {
  return getOfferingsForRegion(regionId).map((o) =>
    getRegionOfferingView(o, regionId),
  );
}

export function getSupportedQuantities(
  offering: GpuOffering,
  regionId: string,
): number[] {
  const view = getRegionOfferingView(offering, regionId);
  if (!view.selectable) {
    return [];
  }
  let quantities = offering.supportedQuantities;
  if (view.maxQuantity != null) {
    quantities = quantities.filter((q) => q <= view.maxQuantity!);
  }
  const quotaLeft = getRemainingOrgGpuQuota();
  quantities = quantities.filter((q) => q <= quotaLeft);
  return quantities;
}

export function getRemainingOrgGpuQuota(): number {
  return Math.max(0, MOCK_ORG_GPU_QUOTA.limit - MOCK_ORG_GPU_QUOTA.allocated);
}

export function getComputePresets(
  offeringId: string,
  quantity: number,
  regionId: string,
  allocationType: AllocationType,
): GpuComputeProfile[] {
  const offering = getOffering(offeringId);
  if (!offering || !regionId) {
    return [];
  }
  return offering.supportedComputeProfiles.filter(
    (p) =>
      p.supportedQuantities.includes(quantity) &&
      p.allocationTypes.includes(allocationType),
  );
}

export function getSupportedAllocationTypes(
  offering: GpuOffering,
): AllocationType[] {
  const types = offering.supportedAllocationTypes ?? ["ON_DEMAND"];
  const hasReservations = MOCK_RESERVATIONS.length > 0;
  if (!hasReservations) {
    return types.filter((t) => t !== "RESERVED");
  }
  return types;
}

export function isQuantityAllowed(
  offeringId: string,
  regionId: string,
  quantity: number,
): boolean {
  const offering = getOffering(offeringId);
  if (!offering) {
    return false;
  }
  return getSupportedQuantities(offering, regionId).includes(quantity);
}

export function sanitizeAfterGpuOfferingChange(
  form: GpuInstanceFormSchema,
  newOfferingId: string,
): Partial<GpuInstanceFormSchema> {
  const offering = getOffering(newOfferingId);
  const patch: Partial<GpuInstanceFormSchema> = { gpuOfferingId: newOfferingId };
  if (!offering || !form.regionId) {
    return patch;
  }

  const quantities = getSupportedQuantities(offering, form.regionId);
  const nextQty = quantities.includes(form.gpuQuantity)
    ? form.gpuQuantity
    : (quantities[0] ?? 1);
  patch.gpuQuantity = nextQty;

  const presets = getComputePresets(
    newOfferingId,
    nextQty,
    form.regionId,
    form.allocationType,
  );
  const keepsProfile = presets.some((p) => p.id === form.computeProfileId);
  patch.computeProfileId = keepsProfile
    ? form.computeProfileId
    : (presets[0]?.id ?? "");

  const allocTypes = getSupportedAllocationTypes(offering);
  if (!allocTypes.includes(form.allocationType)) {
    patch.allocationType = "ON_DEMAND";
    patch.reservationId = "";
    patch.preemptibleAcknowledged = false;
  }

  Object.assign(
    patch,
    sanitizeGpuAllocationFields({ ...form, ...patch }),
  );

  Object.assign(
    patch,
    sanitizeEnvironmentAfterInfrastructureChange({ ...form, ...patch }),
  );

  return patch;
}

export function sanitizeAfterQuantityOrAllocationChange(
  form: GpuInstanceFormSchema,
): Partial<GpuInstanceFormSchema> {
  const patch: Partial<GpuInstanceFormSchema> = {};
  if (!form.gpuOfferingId || !form.regionId) {
    return patch;
  }
  const offering = getOffering(form.gpuOfferingId);
  if (!offering) {
    return patch;
  }

  if (!isQuantityAllowed(form.gpuOfferingId, form.regionId, form.gpuQuantity)) {
    const quantities = getSupportedQuantities(offering, form.regionId);
    patch.gpuQuantity = quantities[0] ?? 1;
  }

  const qty = patch.gpuQuantity ?? form.gpuQuantity;
  const presets = getComputePresets(
    form.gpuOfferingId,
    qty,
    form.regionId,
    form.allocationType,
  );
  if (!presets.some((p) => p.id === form.computeProfileId)) {
    patch.computeProfileId = presets[0]?.id ?? "";
  }

  return patch;
}

export interface GpuStepValidationIssue {
  field: keyof GpuInstanceFormSchema;
  message: string;
}

export function validateGpuStep(values: GpuInstanceFormSchema): GpuStepValidationIssue[] {
  const issues: GpuStepValidationIssue[] = [];

  if (!values.regionId) {
    issues.push({
      field: "gpuOfferingId",
      message: "Choose a deployment region under Basic Information first.",
    });
    return issues;
  }

  if (!values.gpuOfferingId) {
    issues.push({ field: "gpuOfferingId", message: "Select a GPU model." });
    return issues;
  }

  const offering = getOffering(values.gpuOfferingId);
  const view = offering
    ? getRegionOfferingView(offering, values.regionId)
  : null;

  if (!offering || !view?.selectable) {
    issues.push({
      field: "gpuOfferingId",
      message: "Selected GPU is not available in this region.",
    });
    return issues;
  }

  if (!isQuantityAllowed(values.gpuOfferingId, values.regionId, values.gpuQuantity)) {
    issues.push({
      field: "gpuQuantity",
      message:
        "The requested GPU quantity exceeds your remaining organization quota, regional limits, or offering capacity.",
    });
  }

  const presets = getComputePresets(
    values.gpuOfferingId,
    values.gpuQuantity,
    values.regionId,
    values.allocationType,
  );

  if (presets.length === 0) {
    issues.push({
      field: "computeProfileId",
      message:
        "No compatible compute configuration for this GPU, quantity, and allocation type.",
    });
  } else if (!presets.some((p) => p.id === values.computeProfileId)) {
    issues.push({
      field: "computeProfileId",
      message: "Select a compute preset.",
    });
  }

  const allocTypes = getSupportedAllocationTypes(offering);
  if (!allocTypes.includes(values.allocationType)) {
    issues.push({
      field: "allocationType",
      message: "Select a supported allocation type.",
    });
  }

  if (values.allocationType === "RESERVED") {
    if (!values.reservationId?.trim()) {
      issues.push({
        field: "reservationId",
        message: "Select a reservation for reserved capacity.",
      });
    }
  }

  if (values.allocationType === "PREEMPTIBLE" && !values.preemptibleAcknowledged) {
    issues.push({
      field: "preemptibleAcknowledged",
      message: "Acknowledge preemptible capacity interruption risk.",
    });
  }

  if (values.allocationMode === "PARTITION") {
    if (!isPartitionModeSupported(offering, values.regionId)) {
      issues.push({
        field: "allocationMode",
        message: "GPU partition is not supported for this model and region.",
      });
    } else if (!values.partitionProfileId) {
      issues.push({
        field: "partitionProfileId",
        message: "Select a GPU partition profile.",
      });
    } else if (!getPartitionProfileById(values.partitionProfileId)) {
      issues.push({
        field: "partitionProfileId",
        message: "The selected partition profile is no longer compatible.",
      });
    }
  }

  return issues;
}

export function workloadRecommendationText(
  workload: GpuInstanceFormSchema["workloadType"],
  offeringId: string,
): string | undefined {
  if (!workload) {
    return undefined;
  }
  const offering = getOffering(offeringId);
  if (!offering?.recommendedWorkload.includes(workload)) {
    return undefined;
  }
  return workload;
}