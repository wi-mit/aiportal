import {
  NHAI_DEMO_MODELS,
  NHAI_MAAS_DEPLOY_MODELS,
} from "@/components/main/paas-journeys/mock/nhai-models";
import type { AiModel } from "./types";

/**
 * NHAI early-access platform catalog (demo + showcase, eight models).
 * Voice models appear in catalog and harness; MaaS deploy uses {@link NHAI_MAAS_DEPLOY_MODELS}.
 */
export const AI_MODEL_CATALOG: AiModel[] = [...NHAI_DEMO_MODELS];

export function getModelById(modelId: string): AiModel | undefined {
  return AI_MODEL_CATALOG.find((m) => m.id === modelId && m.published);
}

export function getPlaygroundEligibleModels(): AiModel[] {
  return AI_MODEL_CATALOG.filter(
    (m) => m.published && m.sharedInferenceAvailable && m.availabilityStatus === "ready",
  );
}

export { NHAI_MAAS_DEPLOY_MODELS };