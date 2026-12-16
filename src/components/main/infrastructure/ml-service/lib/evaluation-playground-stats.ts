import type { SimulatedUsageStats } from "@/components/main/ai-models/mock/types";
import type { DemoEvaluationResult } from "./evaluation-types";

export function statsFromEvaluationResult(
  result: DemoEvaluationResult | null,
): SimulatedUsageStats | null {
  if (!result) {
    return null;
  }

  const responseTimeMs = result.simulatedDurationMs ?? 0;
  let inputTokens = 128;
  let outputTokens = 48;

  if (result.task === "text-generation" && result.llmPrompt) {
    inputTokens = Math.max(32, Math.round(result.llmPrompt.length * 1.4));
    outputTokens = Math.max(
      64,
      Math.round((result.fineTunedResponse?.length ?? result.baseModelResponse?.length ?? 120) * 1.2),
    );
  } else if (result.task === "text-classification") {
    inputTokens = 96;
    outputTokens = 12;
  } else if (result.task === "image-classification") {
    inputTokens = 256;
    outputTokens = 16;
  } else if (result.task === "fraud-detection") {
    inputTokens = 64;
    outputTokens = 8;
  }

  return {
    inputTokens,
    outputTokens,
    totalTokens: inputTokens + outputTokens,
    responseTimeMs,
    estimatedCostUsd: 0,
    simulated: true,
  };
}