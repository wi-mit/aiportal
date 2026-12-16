import { getModelById } from "@/components/main/ai-models/mock/catalog";
import type { AiModel } from "@/components/main/ai-models/mock/types";
import type { MlModelArtifactRef } from "./evaluation-types";
import type { MlJobRecord } from "../mock/types";

const PLAYGROUND_TEMPLATE_MODEL_ID = "qwen3-8-flash-next";

export function buildMlJobPlaygroundModel(
  job: MlJobRecord,
  artifact: MlModelArtifactRef,
): AiModel | null {
  const base = getModelById(PLAYGROUND_TEMPLATE_MODEL_ID);
  if (!base) {
    return null;
  }

  const label = job.displayName?.trim() || job.name;

  return {
    ...base,
    id: `ml-artifact-${job.id}`,
    name: artifact.name,
    description: `Inference playground for ${label}`,
    capabilities: ["chat", "text-generation"],
    inputModalities: ["text"],
    outputModalities: ["text"],
    playgroundInterface: "chat",
    playgroundParameters: {
      ...base.playgroundParameters,
      systemInstructions: true,
    },
  };
}