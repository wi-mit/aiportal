import { getComputeShape } from "@/components/main/compute/catalog/compute-shapes";
import { GPU_OFFERINGS } from "@/components/main/infrastructure/gpu-instances/mock/catalog";
import { ML_PLATFORM_CPU_SHAPE_ID } from "./schema";

export interface MlJobPriceEstimate {
  display: string;
  configured: boolean;
}

function shapeGpuModelToOfferingId(gpuModel: string): string | null {
  if (gpuModel.includes("H200")) {
    return GPU_OFFERINGS.find((o) => o.model === "H200")?.id ?? null;
  }
  if (gpuModel.includes("RTX 6000")) {
    return GPU_OFFERINGS.find((o) => o.id === "nvidia-rtx-pro-6000-blackwell")?.id ?? null;
  }
  return null;
}

/** Hourly estimate from shared GPU offering catalog — never fabricates zero rates. */
export function estimateMlJobPrice(shapeId: string, notConfiguredLabel: string): MlJobPriceEstimate {
  if (shapeId === ML_PLATFORM_CPU_SHAPE_ID) {
    return { display: notConfiguredLabel, configured: false };
  }
  const shape = getComputeShape(shapeId);
  if (!shape) {
    return { display: notConfiguredLabel, configured: false };
  }
  const offeringId = shapeGpuModelToOfferingId(shape.gpuModel);
  const offering = offeringId ? GPU_OFFERINGS.find((o) => o.id === offeringId) : undefined;
  const unit = offering?.demoHourlyPrice;
  if (unit == null || unit <= 0) {
    return { display: notConfiguredLabel, configured: false };
  }
  const total = unit * shape.gpuQuantity;
  const currency = offering?.currency ?? "AED";
  return {
    display: `${currency} ${total.toFixed(2)} / hr (estimated)`,
    configured: true,
  };
}