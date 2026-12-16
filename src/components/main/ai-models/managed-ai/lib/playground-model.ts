import type { AiModel } from "@/components/main/ai-models/mock/types";
import type { ManagedAiWorkload } from "./types";

export function buildWorkloadPlaygroundModel(workload: ManagedAiWorkload): AiModel {
  return {
    id: workload.id,
    name: workload.name,
    providerId: "managed-ai",
    description: workload.description,
    version: workload.version,
    modelType: "Managed workload",
    inputModalities: ["text"],
    outputModalities: ["text"],
    capabilities: ["chat", "text-generation"],
    sharedInferenceAvailable: false,
    dedicatedDeploymentSupported: true,
    availabilityStatus: "ready",
    published: true,
    availableRegions: ["aiportal-dso-dubai"],
    mockDataDisclaimer:
      "Sample responses are generated in the portal for demonstration. They do not indicate live execution against your repository.",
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