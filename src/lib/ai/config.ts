import type { AiProviderConfig } from "./types";

/**
 * AI provider settings come only from environment variables (never from the browser, never in git).
 * Switching vendor is a config change; no code changes.
 *
 *   AI_PROVIDER   optional, default "openai-compatible" (see `providers/index.ts`)
 *   AI_BASE_URL   API base URL, e.g. https://llm.example.com/v1
 *   AI_MODEL      model name, e.g. qwen2.5:32b
 *   AI_API_KEY    optional for open endpoints
 *
 * `OLLAMA_BASE_URL` / `OLLAMA_MODEL` / `OLLAMA_API_KEY` are accepted as fallbacks.
 *
 * Examples (all speak the OpenAI chat-completions protocol):
 *   Ollama on k8s-dev (AP pod) AI_BASE_URL=http://ollama.meet-development.svc.cluster.local:11434/v1
 *   Ollama from laptop      AI_BASE_URL=https://llm-dev.workinfinity.com/v1
 *   OpenAI          AI_BASE_URL=https://api.openai.com/v1         AI_MODEL=gpt-4o
 *   Gemini          AI_BASE_URL=https://generativelanguage.googleapis.com/v1beta/openai
 *                   AI_MODEL=gemini-2.0-flash
 *   Anthropic       AI_BASE_URL=https://api.anthropic.com/v1      AI_MODEL=claude-sonnet-4-5
 *   Groq            AI_BASE_URL=https://api.groq.com/openai/v1    AI_MODEL=llama-3.3-70b-versatile
 *   OpenRouter      AI_BASE_URL=https://openrouter.ai/api/v1      AI_MODEL=anthropic/claude-sonnet-4.5
 */
export const DEFAULT_AI_PROVIDER = "openai-compatible";

function read(...names: string[]): string {
  for (const name of names) {
    const value = process.env[name]?.trim();
    if (value) {
      return value;
    }
  }
  return "";
}

/**
 * Optional model for Arabic-only deployments (e.g. JAIS). Falls back to AI_MODEL when unset.
 * The server must host this model name on AI_BASE_URL.
 */
export function getArabicModelOverride(): string | null {
  return read("AI_ARABIC_MODEL") || null;
}

/** Returns null when the provider isn't configured, so callers can fail with a clear error. */
export function getAiConfig(): AiProviderConfig | null {
  const baseUrl = read("AI_BASE_URL", "OLLAMA_BASE_URL").replace(/\/+$/, "");
  const model = read("AI_MODEL", "OLLAMA_MODEL");
  if (!baseUrl || !model) {
    return null;
  }
  try {
    const url = new URL(baseUrl);
    if (url.protocol !== "https:" && url.protocol !== "http:") {
      return null;
    }
  } catch {
    return null;
  }
  return {
    provider: read("AI_PROVIDER") || DEFAULT_AI_PROVIDER,
    baseUrl,
    model,
    apiKey: read("AI_API_KEY", "OLLAMA_API_KEY") || null,
  };
}
