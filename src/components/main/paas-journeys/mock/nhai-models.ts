import type { AiModel } from "@/components/main/ai-models/mock/types";

const disclaimer =
  "Catalog pricing and specifications are subject to your organization agreement.";

function chatModel(
  partial: Pick<AiModel, "id" | "name" | "providerId" | "description" | "specifications"> &
    Partial<NhaiCatalogModel>,
): NhaiCatalogModel {
  return {
    version: "flash",
    modelType: "Instruction-tuned language model",
    inputModalities: ["text"],
    outputModalities: ["text"],
    capabilities: ["chat", "text-generation"],
    useCases: ["Assistants", "Agents"],
    sharedInferenceAvailable: true,
    dedicatedDeploymentSupported: true,
    availabilityStatus: "ready",
    published: true,
    availableRegions: ["DeFiTech DSO Dubai"],
    pricing: {
      currency: "AED",
      illustrative: true,
      inputPerMillionTokens: 0.35,
      outputPerMillionTokens: 0.95,
      dedicatedPricingMethod: "Per scale position",
    },
    mockDataDisclaimer: disclaimer,
    playgroundInterface: "chat",
    apiInterface: "chat-completions",
    playgroundParameters: {
      temperature: { min: 0.1, max: 1, default: 0.7, step: 0.1 },
      maxTokens: { min: 256, max: 8192, default: 2048, step: 256 },
      streaming: true,
      systemInstructions: true,
    },
    nhaiHarnessEligible: true,
    ...partial,
  } as NhaiCatalogModel;
}

/** Extends AiModel with harness flags (local to PaaS demos). */
export type NhaiCatalogModel = AiModel & {
  nhaiHarnessEligible?: boolean;
  nhaiVoiceAsr?: boolean;
  nhaiVoiceTts?: boolean;
  /** Full-size models added for the showcase-grade UX (demo-grade ships the flash tier). */
  nhaiShowcase?: boolean;
};

export const NHAI_DEMO_MODELS: NhaiCatalogModel[] = [
  chatModel({
    id: "deepseek-v4-1-flash",
    name: "DeepSeek V4.1 Flash",
    providerId: "deepseek",
    thirdPartyRegistry: "huggingface",
    description: "Fast reasoning-oriented chat model for production deployments.",
    specifications: {
      architecture: "DeepSeek V4 Flash",
      parameterCount: "Flash",
      contextWindow: "128K tokens",
      maxOutputTokens: "8,192 tokens",
    },
  }),
  chatModel({
    id: "glm-5-3-flash",
    name: "GLM-5.3 Flash",
    providerId: "zhipu",
    thirdPartyRegistry: "huggingface",
    description: "Bilingual enterprise assistant model (flash tier).",
    specifications: {
      architecture: "GLM-5.3",
      contextWindow: "96K tokens",
      maxOutputTokens: "8,192 tokens",
    },
  }),
  chatModel({
    id: "qwen3-8-flash-next",
    name: "Qwen3.8 Flash Next",
    providerId: "qwen",
    thirdPartyRegistry: "huggingface",
    description: "Next-generation Qwen flash model for low-latency chat.",
    specifications: {
      architecture: "Qwen3",
      contextWindow: "64K tokens",
      maxOutputTokens: "4,096 tokens",
    },
  }),
  chatModel({
    id: "jais-2-70b",
    name: "Jais 2 70B",
    providerId: "inception",
    description: "Arabic-centric large language model for regional workloads.",
    specifications: {
      architecture: "Jais 2",
      parameterCount: "70B",
      contextWindow: "32K tokens",
      maxOutputTokens: "4,096 tokens",
    },
    pricing: {
      currency: "AED",
      illustrative: true,
      inputPerMillionTokens: 0.85,
      outputPerMillionTokens: 2.1,
    },
  }),
  chatModel({
    id: "deepseek-v4-pro-0813",
    name: "DeepSeek V4-Pro-0813",
    providerId: "deepseek",
    version: "showcase",
    description: "Full-size DeepSeek V4 Pro model (showcase tier).",
    specifications: {
      architecture: "DeepSeek V4 Pro",
      contextWindow: "128K tokens",
      maxOutputTokens: "16,384 tokens",
    },
    pricing: {
      currency: "AED",
      illustrative: true,
      inputPerMillionTokens: 1.1,
      outputPerMillionTokens: 3.2,
    },
    nhaiShowcase: true,
  }),
  chatModel({
    id: "glm-5-3",
    name: "GLM-5.3",
    providerId: "zhipu",
    version: "showcase",
    description: "Full-size GLM-5.3 bilingual model (showcase tier).",
    specifications: {
      architecture: "GLM-5.3",
      contextWindow: "128K tokens",
      maxOutputTokens: "16,384 tokens",
    },
    pricing: {
      currency: "AED",
      illustrative: true,
      inputPerMillionTokens: 0.95,
      outputPerMillionTokens: 2.8,
    },
    nhaiShowcase: true,
  }),
  {
    id: "cohere-transcribe-arabic",
    name: "Cohere Transcribe Arabic",
    providerId: "cohere",
    description: "Speech-to-text for Arabic audio.",
    version: "1.0",
    modelType: "ASR",
    inputModalities: ["audio"],
    outputModalities: ["text"],
    capabilities: ["text-generation"],
    sharedInferenceAvailable: true,
    dedicatedDeploymentSupported: true,
    availabilityStatus: "ready",
    published: true,
    availableRegions: ["DeFiTech DSO Dubai"],
    mockDataDisclaimer: disclaimer,
    playgroundInterface: "chat",
    apiInterface: "chat-completions",
    nhaiHarnessEligible: true,
    nhaiVoiceAsr: true,
  },
  {
    id: "habibi-tts",
    name: "Habibi-TTS",
    providerId: "hypercloud",
    description: "Arabic text-to-speech voice model.",
    version: "1.0",
    modelType: "TTS",
    inputModalities: ["text"],
    outputModalities: ["audio"],
    capabilities: ["text-generation"],
    sharedInferenceAvailable: true,
    dedicatedDeploymentSupported: true,
    availabilityStatus: "ready",
    published: true,
    availableRegions: ["DeFiTech DSO Dubai"],
    mockDataDisclaimer: disclaimer,
    playgroundInterface: "chat",
    apiInterface: "chat-completions",
    nhaiHarnessEligible: true,
    nhaiVoiceTts: true,
  },
];

export const NHAI_DEPLOYABLE_MODEL_IDS = NHAI_DEMO_MODELS.filter(
  (m) => m.dedicatedDeploymentSupported,
).map((m) => m.id);

/** Dedicated MaaS deploy picker: chat / LLM models only (excludes ASR/TTS harness roles). */
export const NHAI_MAAS_DEPLOY_MODELS = NHAI_DEMO_MODELS.filter(
  (m) =>
    m.dedicatedDeploymentSupported &&
    m.availabilityStatus !== "temporarily-unavailable" &&
    !m.nhaiVoiceAsr &&
    !m.nhaiVoiceTts,
);

export function isNhaiModelId(id: string): boolean {
  return NHAI_DEMO_MODELS.some((m) => m.id === id);
}