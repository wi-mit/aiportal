import type { ModelProvider } from "./types";

export const MODEL_PROVIDERS: ModelProvider[] = [
  {
    id: "qwen",
    name: "Qwen / Alibaba Cloud",
    logoPath: "/images/ai-models/providers/qwen.svg",
  },
  {
    id: "hypercloud",
    name: "Tech National",
    logoPath: "/images/ai-models/providers/hypercloud.svg",
  },
  {
    id: "stability",
    name: "Stability AI",
    logoPath: "/images/ai-models/providers/stability.svg",
  },
  {
    id: "open-weights",
    name: "Open Weights Collective",
    logoPath: "/images/ai-models/providers/open-weights.svg",
  },
  {
    id: "customer",
    name: "My Organization",
  },
];

export function getProvider(providerId: string): ModelProvider | undefined {
  return MODEL_PROVIDERS.find((p) => p.id === providerId);
}
