import { getRegionLabel } from "@/components/main/infrastructure/gpu-instances/lib/compatibility";
import {
  getNotebookComputePlan,
  getNotebookEnvironment,
  getStorageOption,
} from "../mock/catalog";
import type { NotebookRecord } from "../mock/types";
import { displayNameFor } from "./records";

export function formatNotebookRegion(regionId: string) {
  return getRegionLabel(regionId);
}

export function formatComputeSummary(record: NotebookRecord) {
  const plan = getNotebookComputePlan(record.computePlanId);
  if (!plan) {
    return "—";
  }
  if (plan.computeType === "gpu" && plan.gpuModel) {
    return `${plan.gpuModel}${plan.gpuQuantity ? ` · ${plan.gpuQuantity} GPU` : ""}`;
  }
  return `${plan.vcpu} vCPU · ${plan.ramGb} GB RAM`;
}

export function formatComputeSecondary(record: NotebookRecord) {
  const plan = getNotebookComputePlan(record.computePlanId);
  if (!plan || plan.computeType !== "gpu") {
    return undefined;
  }
  return `${plan.vcpu} vCPU · ${plan.ramGb} GB RAM`;
}

export function formatStorageSummary(record: NotebookRecord) {
  const option = getStorageOption(record.workspaceStorageGb);
  return option
    ? `${option.sizeGb} GB · ${option.retentionPolicy}`
    : `${record.workspaceStorageGb} GB`;
}

export function formatEnvironmentName(record: NotebookRecord) {
  return getNotebookEnvironment(record.environmentId)?.name ?? record.environmentId;
}

export { displayNameFor };