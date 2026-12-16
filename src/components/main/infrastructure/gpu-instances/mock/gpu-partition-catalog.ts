import type { GpuAvailability } from "./types";

export interface GpuPartitionProfile {
  id: string;
  name: string;
  gpuOfferingId: string;
  regionIds: string[];
  vramGb: number;
  computeAllocation: string;
  availability: GpuAvailability;
  hourlyPriceAddon?: number;
}

/** Published partition profiles — only offerings explicitly enabled for PARTITION. */
export const GPU_PARTITION_PROFILES: GpuPartitionProfile[] = [
  {
    id: "l40s-slice-half",
    name: "Half GPU slice",
    gpuOfferingId: "nvidia-h200-141",
    regionIds: ["aiportal-dso-dubai"],
    vramGb: 24,
    computeAllocation: "50% SM · 50% memory",
    availability: "AVAILABLE",
    hourlyPriceAddon: 1.45,
  },
  {
    id: "l40s-slice-quarter",
    name: "Quarter GPU slice",
    gpuOfferingId: "nvidia-h200-141",
    regionIds: ["aiportal-dso-dubai"],
    vramGb: 12,
    computeAllocation: "25% SM · 25% memory",
    availability: "LIMITED",
    hourlyPriceAddon: 0.85,
  },
];