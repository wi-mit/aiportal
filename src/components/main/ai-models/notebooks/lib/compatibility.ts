import {
  getGpuNodeType,
  getNotebookComputePlan,
  getNotebookEnvironment,
  getStorageOption,
  isEnvironmentAvailableInRegion,
  listPlansForSelection,
} from "../mock/catalog";
import { validateEnvironmentVariables } from "./environment-variables";
import type { NotebookFormValues } from "./schema";

export function validateComputeCompatibility(values: NotebookFormValues) {
  const env = getNotebookEnvironment(values.environmentId);
  const node = getGpuNodeType(values.gpuNodeTypeId);
  if (!env || !node) {
    return { ok: false, reason: "missing_selection" as const };
  }
  if (!isEnvironmentAvailableInRegion(values.environmentId, values.regionId)) {
    return { ok: false, reason: "region_environment" as const };
  }
  if (!env.supportedGpuNodeTypeIds.includes(values.gpuNodeTypeId)) {
    return { ok: false, reason: "gpu_node_environment" as const };
  }
  if (!node.supportedGpuCounts.includes(values.gpuCount)) {
    return { ok: false, reason: "gpu_count" as const };
  }
  if (!node.supportedVcpu.includes(values.vcpuCount)) {
    return { ok: false, reason: "vcpu" as const };
  }
  if (!node.supportedMemoryMiB.includes(values.memoryMiB)) {
    return { ok: false, reason: "memory" as const };
  }
  if (values.computeMode === "preset") {
    const plan = getNotebookComputePlan(values.computePlanId ?? "");
    if (!plan?.isPreset) {
      return { ok: false, reason: "preset_missing" as const };
    }
  }
  const eligible = listPlansForSelection(
    values.regionId,
    values.environmentId,
    values.computeType,
  );
  if (values.computePlanId && !eligible.some((item) => item.id === values.computePlanId)) {
    return { ok: false, reason: "plan_unavailable" as const };
  }
  return { ok: true as const };
}

export function validateStorageCompatibility(values: NotebookFormValues) {
  if (values.storageMode === "platform-default" && !values.storageCustomizeEnabled) {
    return { ok: true as const };
  }
  const option = getStorageOption(values.workspaceStorageGb);
  if (!option) {
    return { ok: false, reason: "storage_unavailable" as const };
  }
  if (!option.supportedRegions.includes(values.regionId)) {
    return { ok: false, reason: "storage_region" as const };
  }
  return { ok: true as const };
}

export function validateEnvironmentStep(values: NotebookFormValues) {
  const envError = validateEnvironmentVariables(values.environmentVariables);
  if (envError) {
    return { ok: false as const, reason: envError };
  }
  if (!getNotebookEnvironment(values.environmentId)) {
    return { ok: false as const, reason: "missing_environment" as const };
  }
  return { ok: true as const };
}

export function sanitizePlanAfterRegionChange(
  values: NotebookFormValues,
): Partial<NotebookFormValues> {
  const envOk = isEnvironmentAvailableInRegion(values.environmentId, values.regionId);
  const patch: Partial<NotebookFormValues> = {};
  if (!envOk) {
    const fallback = getNotebookEnvironment("python");
    if (fallback?.supportedRegions.includes(values.regionId)) {
      patch.environmentId = "python";
    }
  }
  const environmentId = patch.environmentId ?? values.environmentId;
  const plans = listPlansForSelection(values.regionId, environmentId, values.computeType);
  if (values.computePlanId && !plans.some((p) => p.id === values.computePlanId)) {
    patch.computePlanId = plans[0]?.id ?? "";
  }
  if (values.storageMode === "custom") {
    const storage = getStorageOption(values.workspaceStorageGb);
    if (storage && !storage.supportedRegions.includes(values.regionId)) {
      patch.workspaceStorageGb = 50;
    }
  }
  return patch;
}