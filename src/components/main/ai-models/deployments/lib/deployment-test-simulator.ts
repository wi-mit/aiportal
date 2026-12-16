import type { AiModel } from "../../mock/types";

const EXACT_RESPONSES: Record<string, string> = {
  "explain gpu cloud computing in simple terms.":
    "GPU cloud computing allows businesses to use powerful graphics processors over the internet without buying their own hardware. It is useful for AI training, inference, simulations and other demanding workloads.",
  "write a short customer-support reply.":
    "Thank you for contacting us. We have received your request and are reviewing the details. Our team will share an update as soon as possible.",
  "summarize the benefits of ai automation.":
    "AI automation can reduce repetitive manual work, speed up decision support, improve consistency, and help teams focus on higher-value tasks—when deployed with clear governance and monitoring.",
  "explain the difference between ai training and inference.":
    "Training teaches a model from data and updates its weights. Inference applies the trained model to new inputs to produce outputs such as text, embeddings, or classifications.",
};

function normalizePrompt(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, " ");
}

function hashString(input: string): number {
  let hash = 0;
  for (let i = 0; i < input.length; i += 1) {
    hash = (hash << 5) - hash + input.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
}

export function simulateDeploymentTestResponse(
  model: AiModel,
  userPrompt: string,
): string {
  const normalized = normalizePrompt(userPrompt);
  if (EXACT_RESPONSES[normalized]) {
    return EXACT_RESPONSES[normalized];
  }

  if (normalized.includes("gpu") || normalized.includes("cloud")) {
    return "GITEX GPU capacity is billed on demand for AI workloads. Requests are routed through your deployment endpoint under your compartment policies and quotas.";
  }
  if (normalized.includes("support") || normalized.includes("customer")) {
    return "Thank you for your message. A support agent will follow up if further action is needed. This reply was generated from your configured model and guardrails.";
  }
  if (normalized.includes("security") || normalized.includes("api key")) {
    return "Send an Authorization header with your platform API key. Manage keys under API Access and map principals according to your security policy.";
  }

  const index = hashString(`${model.id}:${normalized}`) % 3;
  const variants = [
    `${model.name} completed your request using the settings on this deployment.`,
    `Here is a response from ${model.name} (variant ${index + 1}). Adjust temperature and max tokens in the playground configuration as needed.`,
    `Regarding "${userPrompt.slice(0, 64)}${userPrompt.length > 64 ? "…" : ""}" — ${model.name} produced this output for your review.`,
  ];
  return variants[index] ?? variants[0]!;
}

export function estimateTokenCount(text: string): number {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words * 1.3));
}