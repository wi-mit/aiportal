import type { ModelComputePlan, ModelRegion } from "./types";

import { AIPORTAL_DEPLOYABLE_MODEL_IDS } from "@/components/main/paas-journeys/mock/aiportal-models";

const LEGACY_UAE_NORTH_ID = "uae-north-1";

export const MODEL_REGIONS: ModelRegion[] = [
  { id: "aiportal-dso-dubai", label: "DeFiTech DSO Dubai" },
  { id: "eu-west-1", label: "EU West 1" },
  { id: "us-east-1", label: "US East 1" },
];

export const MODEL_COMPUTE_PLANS: ModelComputePlan[] = [
  {
    id: "dev-l4x1",
    name: "Development",
    tier: "development",
    gpuModel: "NVIDIA L4",
    gpuQuantity: 1,
    vcpu: 8,
    ramGb: 32,
    gpuMemoryGb: 24,
    hourlyRateUsd: 1.85,
    supportedModelIds: [...AIPORTAL_DEPLOYABLE_MODEL_IDS],
    supportedRegionIds: ["aiportal-dso-dubai", "eu-west-1"],
    inferenceEngine: "vLLM",
    autoscalingSupported: false,
    maxReplicas: 2,
    scaleToZeroSupported: false,
  },
  {
    id: "std-a10x1",
    name: "Standard",
    tier: "standard",
    gpuModel: "NVIDIA A10",
    gpuQuantity: 1,
    vcpu: 16,
    ramGb: 64,
    gpuMemoryGb: 24,
    hourlyRateUsd: 3.4,
    supportedModelIds: [...AIPORTAL_DEPLOYABLE_MODEL_IDS],
    supportedRegionIds: ["aiportal-dso-dubai", "eu-west-1", "us-east-1"],
    inferenceEngine: "NVIDIA NIM",
    autoscalingSupported: true,
    maxReplicas: 6,
    scaleToZeroSupported: false,
  },
  {
    id: "perf-l40sx2",
    name: "Performance",
    tier: "performance",
    gpuModel: "NVIDIA L40S",
    gpuQuantity: 2,
    vcpu: 32,
    ramGb: 128,
    gpuMemoryGb: 96,
    hourlyRateUsd: 8.75,
    supportedModelIds: [...AIPORTAL_DEPLOYABLE_MODEL_IDS],
    supportedRegionIds: ["aiportal-dso-dubai"],
    inferenceEngine: "NVIDIA Dynamo",
    autoscalingSupported: true,
    maxReplicas: 12,
    scaleToZeroSupported: true,
  },
];

export function getComputePlan(id: string) {
  return MODEL_COMPUTE_PLANS.find((p) => p.id === id);
}

export function getRegion(id: string) {
  const normalized = id === LEGACY_UAE_NORTH_ID ? "aiportal-dso-dubai" : id;
  return MODEL_REGIONS.find((r) => r.id === normalized);
}