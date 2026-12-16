import type { AiModel, PlaygroundSettingsState, SimulatedUsageStats } from "../mock/types";

const CHAT_RESPONSES: Record<string, string[]> = {
  default: [
    "Request processed with your current playground configuration.",
    "Review quotas, network egress, endpoint health, and rollback plans before production traffic.",
  ],
};

export function simulateChatResponse(
  model: AiModel,
  userPrompt: string,
  settings?: PlaygroundSettingsState,
): string {
  const pool = CHAT_RESPONSES.default;
  const index = Math.abs(hashString(`${model.id}:${userPrompt}`)) % pool.length;
  const base = `${model.name}: ${pool[index]}`;
  const excerpt =
    userPrompt.length > 120 ? `${userPrompt.slice(0, 120)}…` : userPrompt;
  const systemNote = settings?.systemInstructions.trim()
    ? "\n\n— System instructions were applied for this session."
    : "";
  const formatNote =
    settings?.responseFormat === "json"
      ? "\n\n— Response format set to JSON."
      : "";
  const toolsNote =
    settings?.functions && settings.functions.length > 0
      ? `\n\n— ${settings.functions.length} tool definition(s) included (${settings.functions.map((f) => f.name).join(", ")}).`
      : "";
  const customSeed = settings && settings.seed.trim() !== "" && settings.seed !== "42";
  const samplingNote =
    settings &&
    (settings.topK !== 40 ||
      settings.minP !== 0 ||
      settings.repetitionPenalty !== 0 ||
      settings.presencePenalty !== 0 ||
      settings.frequencyPenalty !== 0 ||
      customSeed)
      ? "\n\n— Custom sampling parameters were applied."
      : "";
  return `${base}\n\n— Prompt excerpt: "${excerpt}"${systemNote}${formatNote}${toolsNote}${samplingNote}`;
}

export function simulateEmbeddingVector(
  model: AiModel,
  text: string,
  dimensions = 8,
): number[] {
  const seed = hashString(`${model.id}:${text}`);
  return Array.from({ length: dimensions }, (_, i) => {
    const value = Math.sin(seed * (i + 1) * 0.13) * 0.5;
    return Math.round(value * 10000) / 10000;
  });
}

export function getEmbeddingDimensions(model: AiModel): number {
  if (model.id === "embed-text-v2") {
    return 384;
  }
  return 256;
}

export function buildUsageStats(
  model: AiModel,
  inputText: string,
  outputText: string,
): SimulatedUsageStats {
  const inputTokens = estimateTokens(inputText);
  const outputTokens = estimateTokens(outputText);
  const total = inputTokens + outputTokens;
  return buildUsageStatsFromTokens(model, inputTokens, outputTokens, {
    responseTimeMs: 400 + (total % 900),
    simulated: true,
  });
}

/** Stats from known token counts. Live chat passes real counts and the measured response time. */
export function buildUsageStatsFromTokens(
  model: AiModel,
  inputTokens: number,
  outputTokens: number,
  meta: { responseTimeMs: number; simulated: boolean },
): SimulatedUsageStats {
  const total = inputTokens + outputTokens;
  const pricing = model.pricing;
  let cost = 0;
  if (pricing?.inputPerMillionTokens) {
    cost += (inputTokens / 1_000_000) * pricing.inputPerMillionTokens;
  }
  if (pricing?.outputPerMillionTokens) {
    cost += (outputTokens / 1_000_000) * pricing.outputPerMillionTokens;
  }
  if (pricing?.embeddingPerMillionTokens && model.playgroundInterface === "embedding") {
    cost = (inputTokens / 1_000_000) * pricing.embeddingPerMillionTokens;
  }
  if (pricing?.imagePerUnit && model.playgroundInterface === "image") {
    cost = pricing.imagePerUnit;
  }

  return {
    inputTokens,
    outputTokens,
    totalTokens: total,
    responseTimeMs: meta.responseTimeMs,
    estimatedCostUsd: Math.round(cost * 1_000_000) / 1_000_000,
    simulated: meta.simulated,
  };
}

export function defaultPlaygroundSettings(model: AiModel): PlaygroundSettingsState {
  const p = model.playgroundParameters;
  const chatDefaults = model.playgroundInterface === "chat";
  return {
    systemInstructions: "",
    temperature: p?.temperature?.default ?? 0.7,
    maxOutputTokens: p?.maxTokens?.default ?? 512,
    topP: p?.topP?.default ?? (chatDefaults ? 1 : 0.95),
    minP: p?.minP?.default ?? 0,
    topK: p?.topK?.default ?? (chatDefaults ? 40 : 0),
    repetitionPenalty: p?.repetitionPenalty?.default ?? 0,
    presencePenalty: p?.presencePenalty?.default ?? 0,
    frequencyPenalty: p?.frequencyPenalty?.default ?? 0,
    streaming: Boolean(p?.streaming),
    negativePrompt: "",
    imageSize: p?.imageSizes?.[0] ?? "512x512",
    imageCount: 1,
    seed: chatDefaults ? "42" : "",
    responseFormat: "text",
    functions: [],
  };
}

function estimateTokens(text: string): number {
  if (!text.trim()) {
    return 0;
  }
  return Math.max(1, Math.ceil(text.length / 4));
}

function hashString(value: string): number {
  let hash = 0;
  for (let i = 0; i < value.length; i++) {
    hash = (hash << 5) - hash + value.charCodeAt(i);
    hash |= 0;
  }
  return hash;
}

export async function delayMs(ms: number, signal?: { cancelled: boolean }) {
  const step = 40;
  let elapsed = 0;
  while (elapsed < ms) {
    if (signal?.cancelled) {
      throw new Error("cancelled");
    }
    const chunk = Math.min(step, ms - elapsed);
    await new Promise<void>((resolve) => {
      window.setTimeout(() => resolve(), chunk);
    });
    elapsed += chunk;
  }
  if (signal?.cancelled) {
    throw new Error("cancelled");
  }
}

/** Reveal assistant text incrementally (ChatGPT-style) when streaming is enabled. */
export async function streamTypeText(
  fullText: string,
  onUpdate: (visibleText: string) => void,
  signal: { cancelled: boolean },
  options?: { streaming?: boolean },
): Promise<string> {
  const streaming = options?.streaming ?? true;
  if (!streaming) {
    onUpdate(fullText);
    return fullText;
  }

  if (!fullText) {
    onUpdate("");
    return "";
  }

  let visible = "";
  for (let i = 0; i < fullText.length; i += 1) {
    if (signal.cancelled) {
      break;
    }
    const ch = fullText[i]!;
    visible += ch;
    onUpdate(visible);

    let pauseMs = 14 + (i % 5) * 3;
    if (ch === " ") {
      pauseMs = 6;
    } else if (ch === "\n") {
      pauseMs = 36;
    } else if (ch === "." || ch === "!" || ch === "?" || ch === ",") {
      pauseMs = 52;
    }

    try {
      await delayMs(pauseMs, signal);
    } catch {
      break;
    }
  }

  return visible;
}