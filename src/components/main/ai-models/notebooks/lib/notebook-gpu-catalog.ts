import { GPU_OFFERINGS } from "@/components/main/infrastructure/gpu-instances/mock/catalog";
import type { GpuOffering } from "@/components/main/infrastructure/gpu-instances/mock/types";
import { gibToMib } from "./memory";
import type { NotebookComputePlan, NotebookGpuNodeType } from "../mock/types";

const PRESET_ENVIRONMENT_IDS = ["python", "pytorch", "tensorflow", "cuda-dev"] as const;

function notebookGpuNodeFromOffering(offering: GpuOffering): NotebookGpuNodeType {
  const vcpuSet = [
    ...new Set(offering.supportedComputeProfiles.map((profile) => profile.vcpu)),
  ].sort((a, b) => a - b);
  const memorySet = [
    ...new Set(offering.supportedComputeProfiles.map((profile) => gibToMib(profile.ramGb))),
  ];
  return {
    id: offering.id,
    label: offering.name,
    supportedGpuCounts: offering.supportedQuantities,
    supportedVcpu: vcpuSet.length > 0 ? vcpuSet : [8],
    supportedMemoryMiB: memorySet.length > 0 ? memorySet : [gibToMib(32)],
    supportedEnvironmentIds: [...PRESET_ENVIRONMENT_IDS],
    supportedRegions: [...offering.regionIds],
  };
}

function notebookPresetFromOffering(offering: GpuOffering): NotebookComputePlan {
  const profile = offering.supportedComputeProfiles[0];
  const vcpu = profile?.vcpu ?? 8;
  const ramGb = profile?.ramGb ?? 32;
  const hourly =
    (offering.demoHourlyPrice ?? 0) + (profile?.additionalHourlyPrice ?? 0);
  return {
    id: `preset-${offering.id}`,
    name: offering.name,
    isPreset: true,
    computeType: "gpu",
    gpuNodeTypeId: offering.id,
    gpuModel: offering.name,
    gpuQuantity: 1,
    vcpu,
    ramGb,
    memoryMiB: gibToMib(ramGb),
    vramGb: offering.vramGb,
    supportedRegions: [...offering.regionIds],
    supportedEnvironmentIds: [...PRESET_ENVIRONMENT_IDS],
    hourlyComputeUsd: hourly,
    summary: offering.description ?? offering.name,
  };
}

export const NOTEBOOK_CATALOG_GPU_OFFERING_NODES: NotebookGpuNodeType[] =
  GPU_OFFERINGS.map(notebookGpuNodeFromOffering);

export const NOTEBOOK_CATALOG_GPU_OFFERING_PRESETS: NotebookComputePlan[] =
  GPU_OFFERINGS.map(notebookPresetFromOffering);

export const DEFAULT_NOTEBOOK_GPU_OFFERING_ID = "nvidia-h200-141";

export function notebookPresetPlanIdForOffering(offeringId: string) {
  return `preset-${offeringId}`;
}

export function notebookOfferingIdFromPlanId(planId: string | undefined) {
  if (!planId?.startsWith("preset-")) {
    return undefined;
  }
  return planId.slice("preset-".length);
}