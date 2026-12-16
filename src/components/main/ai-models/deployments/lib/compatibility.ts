import { isAiportalModelId } from "@/components/main/paas-journeys/mock/aiportal-models";
import { getModelById, listDeployableModels } from "../../lib/model-registry";
import { isCustomerOwnedModelId } from "../../lib/model-registry";
import { MODEL_COMPUTE_PLANS, MODEL_REGIONS } from "../mock/compute-plans";
import type { ModelComputePlan } from "../mock/types";

export function listEligibleModelsForDeployment() {
  return listDeployableModels();
}

export function getCompatiblePlans(
  modelId: string,
  regionId?: string,
): ModelComputePlan[] {
  return MODEL_COMPUTE_PLANS.filter((plan) => {
    if (!isCustomerOwnedModelId(modelId) && !plan.supportedModelIds.includes(modelId)) {
      return false;
    }
    if (regionId && !plan.supportedRegionIds.includes(regionId)) {
      return false;
    }
    return true;
  });
}

export function getCompatibleRegions(modelId: string) {
  if (isCustomerOwnedModelId(modelId)) {
    return MODEL_REGIONS;
  }
  const model = getModelById(modelId);
  if (!model) {
    return [];
  }
  const planRegions = new Set(
    MODEL_COMPUTE_PLANS.filter((p) => p.supportedModelIds.includes(modelId)).flatMap(
      (p) => p.supportedRegionIds,
    ),
  );
  if (planRegions.size === 0) {
    return MODEL_REGIONS;
  }
  return MODEL_REGIONS.filter((r) => planRegions.has(r.id));
}

export function getModelVersions(modelId: string): string[] {
  const model = getModelById(modelId);
  if (!model?.version) {
    return ["latest"];
  }
  return [model.version, "latest"];
}
