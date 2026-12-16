import { AiChatClientError, streamAiChat } from "@/components/main/ai-models/lib/ai-chat-client";
import {
  buildUsageStats,
  buildUsageStatsFromTokens,
} from "@/components/main/ai-models/lib/playground-simulator";
import type {
  PlaygroundSettingsState,
  SimulatedUsageStats,
} from "@/components/main/ai-models/mock/types";
import { AI_MAX_OUTPUT_TOKENS } from "@/lib/ai/wire";
import { buildWorkloadPlaygroundModel } from "./playground-model";
import type { ManagedAiEndpoint, ManagedAiWorkload } from "./types";

export type ManagedAiPlaygroundAdapterResult =
  | {
      ok: true;
      responseText: string;
      stats: SimulatedUsageStats;
      requestId: string;
      toolTrace: { step: number; name: string; status: string; durationMs: number; summary: string }[];
      responseMode: "live" | "sample";
    }
  | { ok: false; code: "endpoint_unavailable" | "auth_required" | "invalid_input" | "provider_error"; message: string };

function workloadSystemPrompt(workload: ManagedAiWorkload): string {
  const key = workload.templateKey;
  if (key === "llm-auditor") {
    return "You are an LLM Auditor. Evaluate the provided response against the user question and evaluation instructions. Return clean plain text with clear sections: Verdict, Factual Accuracy, Completeness, Unsupported Claims, and Recommendation.";
  }
  if (key === "youtube-analyst") {
    return "You are a YouTube Content Analyst. Provide a clear, structured analysis based on the user's request and video reference in clean plain text.";
  }
  if (key === "blog-writer") {
    return "You are an enterprise technical blog writer. Write a polished, well-structured article draft in clean plain text.";
  }
  if (key === "financial-advisor") {
    return "You are a financial analysis assistant for an enterprise demo. Provide a clear, balanced comparative overview with key assumptions in clean plain text.";
  }
  if (key === "ai-security-agent") {
    return "You are an AI Security Operations analyst. Triage the alert with Severity, Findings, and Recommended Next Steps in clean plain text.";
  }
  return `You are the ${workload.name} managed AI workload. Provide a clear, helpful response in clean plain text.`;
}

export interface ManagedAiPlaygroundAdapter {
  executeTextRequest(input: {
    workload: ManagedAiWorkload;
    endpoint: ManagedAiEndpoint;
    prompt: string;
    authenticated: boolean;
    settings?: PlaygroundSettingsState;
    signal?: AbortSignal;
    onText?: (partial: string) => void;
  }): Promise<ManagedAiPlaygroundAdapterResult>;
}

export const managedAiMockPlaygroundAdapter: ManagedAiPlaygroundAdapter = {
  async executeTextRequest({ workload, endpoint, prompt, authenticated, settings, signal, onText }) {
    if (endpoint.status !== "running") {
      return {
        ok: false,
        code: "endpoint_unavailable",
        message: "Testing is available only while the endpoint is running.",
      };
    }
    if (!authenticated) {
      return { ok: false, code: "auth_required", message: "Apply a valid API key before sending requests." };
    }
    if (!prompt.trim()) {
      return { ok: false, code: "invalid_input", message: "Enter a text request to continue." };
    }

    const model = buildWorkloadPlaygroundModel(workload);
    const startedAt = performance.now();
    let responseText = "";

    try {
      const usage = await streamAiChat({
        request: {
          messages: [{ role: "user", content: prompt.trim() }],
          modelId: model.id,
          modelName: workload.name,
          systemPrompt: workloadSystemPrompt(workload),
          temperature: settings?.temperature,
          maxTokens: settings ? Math.min(settings.maxOutputTokens, AI_MAX_OUTPUT_TOKENS) : 1024,
          topP: settings && settings.topP > 0 && settings.topP < 1 ? settings.topP : undefined,
          json: settings?.responseFormat === "json",
        },
        signal: signal ?? new AbortController().signal,
        onText: (chunk) => {
          responseText += chunk;
          onText?.(responseText);
        },
      });

      if (!responseText.trim()) {
        return { ok: false, code: "provider_error", message: "The AI returned an empty response. Try again." };
      }

      const elapsedMs = Math.max(1, Math.round(performance.now() - startedAt));
      const estimated = buildUsageStats(model, prompt, responseText);
      const real = usage && usage.inputTokens + usage.outputTokens > 0 ? usage : null;
      const stats = buildUsageStatsFromTokens(
        model,
        real?.inputTokens ?? estimated.inputTokens,
        real?.outputTokens ?? estimated.outputTokens,
        { responseTimeMs: elapsedMs, simulated: false },
      );
      const requestId = `mai-req-${Date.now().toString(36)}`;
      return {
        ok: true,
        responseText,
        stats,
        requestId,
        toolTrace: [
          {
            step: 1,
            name: "ingress",
            status: "ok",
            durationMs: Math.min(40, elapsedMs),
            summary: "Validated request envelope",
          },
          {
            step: 2,
            name: workload.templateKey,
            status: "ok",
            durationMs: Math.max(1, elapsedMs - Math.min(40, elapsedMs)),
            summary: "Generated live AI workload response",
          },
        ],
        responseMode: "live",
      };
    } catch (error) {
      const message =
        error instanceof AiChatClientError
          ? `AI request failed (${error.code}).`
          : "AI request failed. Please try again.";
      return { ok: false, code: "provider_error", message };
    }
  },
};