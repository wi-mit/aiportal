import {
  AIPORTAL_DEMO_MODELS,
  AIPORTAL_MAAS_DEPLOY_MODELS,
} from "@/components/main/paas-journeys/mock/aiportal-models";
import type { AiModel } from "./types";

/**
 * AiPortal early-access platform catalog (demo + showcase, eight models).
 * Voice models appear in catalog and harness; MaaS deploy uses {@link AIPORTAL_MAAS_DEPLOY_MODELS}.
 */
export const AI_MODEL_CATALOG: AiModel[] = [...AIPORTAL_DEMO_MODELS];

export function getModelById(modelId: string): AiModel | undefined {
  return AI_MODEL_CATALOG.find((m) => m.id === modelId && m.published);
}

export function getPlaygroundEligibleModels(): AiModel[] {
  return AI_MODEL_CATALOG.filter(
    (m) => m.published && m.sharedInferenceAvailable && m.availabilityStatus === "ready",
  );
}

export { AIPORTAL_MAAS_DEPLOY_MODELS };