import type { ModelDeploymentRecord } from "../deployments/mock/types";
import type { AiModel } from "../mock/types";

/**
 * Deployments are saved in the browser, so an older one can reference a model that has since been
 * removed from the catalog. Instead of blocking the Playground with "model not found", describe
 * it as a plain chat model: the live chat is answered by the configured AI provider anyway.
 */
export function buildFallbackChatModel(deployment: ModelDeploymentRecord): AiModel {
  return {
    id: deployment.modelId,
    name: deployment.modelId,
    providerId: "customer",
    description: deployment.description ?? "Chat model.",
    version: deployment.modelVersion,
    modelType: "Chat model",
    inputModalities: ["text"],
    outputModalities: ["text"],
    capabilities: ["chat", "text-generation"],
    sharedInferenceAvailable: false,
    dedicatedDeploymentSupported: true,
    availabilityStatus: "ready",
    published: true,
    availableRegions: [deployment.regionId],
    mockDataDisclaimer: "",
    playgroundInterface: "chat",
    apiInterface: "chat-completions",
    playgroundParameters: {
      temperature: { min: 0.1, max: 1, default: 0.7, step: 0.1 },
      maxTokens: { min: 256, max: 8192, default: 2048, step: 256 },
      streaming: true,
      systemInstructions: true,
    },
  };
}
