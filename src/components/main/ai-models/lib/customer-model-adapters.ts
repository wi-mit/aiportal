import type { AiModel } from "../mock/types";
import type { CustomerModelRecord } from "./customer-model-types";

export function slugFromDisplayName(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
}

export function customerModelToAiModel(record: CustomerModelRecord): AiModel {
  const capabilities = record.capabilities.filter((c): c is AiModel["capabilities"][number] =>
    [
      "chat",
      "text-generation",
      "image-generation",
      "vision",
      "embeddings",
    ].includes(c),
  );

  return {
    id: record.id,
    name: record.displayName,
    providerId: "customer",
    description: record.description ?? "Customer-registered model.",
    version: record.revision ?? "1.0.0",
    modelType: record.category,
    inputModalities: record.inputModalities as AiModel["inputModalities"],
    outputModalities: record.outputModalities as AiModel["outputModalities"],
    capabilities: capabilities.length ? capabilities : ["chat"],
    sharedInferenceAvailable: false,
    dedicatedDeploymentSupported: true,
    availabilityStatus: record.status === "READY" ? "ready" : "restricted",
    published: true,
    availableRegions: ["DeFiTech DSO Dubai", "UAE Central 1", "EU West 1"],
    mockDataDisclaimer: "Customer-owned model — simulated registration and deployment.",
    playgroundInterface: capabilities.includes("embeddings")
      ? "embedding"
      : capabilities.includes("vision")
        ? "vision"
        : capabilities.includes("image-generation")
          ? "image"
          : "chat",
    apiInterface: capabilities.includes("embeddings")
      ? "embeddings"
      : capabilities.includes("vision")
        ? "vision"
        : capabilities.includes("image-generation")
          ? "images"
          : "chat-completions",
  };
}