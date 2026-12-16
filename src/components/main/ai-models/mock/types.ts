export type ModelModality = "text" | "image" | "audio" | "embedding";

export type ModelCapability =
  | "chat"
  | "text-generation"
  | "image-generation"
  | "vision"
  | "embeddings";

export type ModelAvailabilityStatus =
  | "ready"
  | "temporarily-unavailable"
  | "restricted";

export type PlaygroundInterface = "chat" | "image" | "embedding" | "vision";

export type ModelApiInterface =
  | "chat-completions"
  | "images"
  | "embeddings"
  | "vision";

export interface ModelProvider {
  id: string;
  name: string;
  logoPath?: string;
}

export interface ModelPricing {
  currency: string;
  illustrative: boolean;
  inputPerMillionTokens?: number;
  outputPerMillionTokens?: number;
  imagePerUnit?: number;
  embeddingPerMillionTokens?: number;
  dedicatedPricingMethod?: string;
}

export interface ModelSpecifications {
  architecture?: string;
  parameterCount?: string;
  contextWindow?: string;
  maxOutputTokens?: string;
  inputTypes?: string[];
  outputTypes?: string[];
  inferenceCapabilities?: string[];
  revision?: string;
  license?: string;
}

export interface ModelDocumentation {
  overview?: string;
  examplePrompts?: string[];
  parameters?: { name: string; description: string }[];
  providerDocUrl?: string;
  integrationNotes?: string;
}

export interface PlaygroundNumericRange {
  min: number;
  max: number;
  default: number;
  step: number;
}

export interface PlaygroundParameterRanges {
  temperature?: PlaygroundNumericRange;
  maxTokens?: PlaygroundNumericRange;
  topP?: PlaygroundNumericRange;
  minP?: PlaygroundNumericRange;
  topK?: PlaygroundNumericRange;
  repetitionPenalty?: PlaygroundNumericRange;
  presencePenalty?: PlaygroundNumericRange;
  frequencyPenalty?: PlaygroundNumericRange;
  streaming?: boolean;
  systemInstructions?: boolean;
  negativePrompt?: boolean;
  imageSizes?: string[];
  maxImages?: number;
  seed?: boolean;
  imageUpload?: boolean;
  tools?: boolean;
}

export interface PlaygroundToolFunction {
  id: string;
  definitionJson: string;
  name: string;
}

export interface AiModel {
  id: string;
  name: string;
  providerId: string;
  description: string;
  longDescription?: string;
  version?: string;
  modelType?: string;
  inputModalities: ModelModality[];
  outputModalities: ModelModality[];
  capabilities: ModelCapability[];
  useCases?: string[];
  typicalApplications?: string[];
  sharedInferenceAvailable: boolean;
  dedicatedDeploymentSupported: boolean;
  availabilityStatus: ModelAvailabilityStatus;
  published: boolean;
  availableRegions: string[];
  pricing?: ModelPricing;
  specifications?: ModelSpecifications;
  documentation?: ModelDocumentation;
  /** Visible mock disclaimer for catalog records */
  mockDataDisclaimer: string;
  /** Optional third-party model registry (demo badge in catalog). */
  thirdPartyRegistry?: "huggingface";
  playgroundInterface: PlaygroundInterface;
  apiInterface: ModelApiInterface;
  playgroundParameters?: PlaygroundParameterRanges;
}

export interface PlaygroundChatMessage {
  id: string;
  role: "user" | "assistant" | "system";
  content: string;
  modelId?: string;
  modelName?: string;
}

export type PlaygroundResponseFormat = "text" | "json";

export interface PlaygroundSettingsState {
  systemInstructions: string;
  temperature: number;
  maxOutputTokens: number;
  topP: number;
  minP: number;
  topK: number;
  repetitionPenalty: number;
  presencePenalty: number;
  frequencyPenalty: number;
  streaming: boolean;
  responseFormat: PlaygroundResponseFormat;
  negativePrompt: string;
  imageSize: string;
  imageCount: number;
  seed: string;
  functions: PlaygroundToolFunction[];
}

export interface SimulatedUsageStats {
  inputTokens: number;
  outputTokens: number;
  totalTokens: number;
  responseTimeMs: number;
  estimatedCostUsd: number;
  /** False when the numbers come from a real model call (live chat). */
  simulated: boolean;
}

export type CatalogCategoryFilter =
  | "all"
  | "chat"
  | "text-generation"
  | "image-generation"
  | "vision"
  | "embeddings";

export type CatalogAvailabilityFilter =
  | "all"
  | "shared"
  | "dedicated"
  | "unavailable"
  | "restricted";
