import type { AiChatEvent, AiErrorCode } from "./types";

/** Browser-facing chat API. The browser never sees the provider URL, model key or raw upstream errors. */
export const AI_CHAT_API_PATH = "/api/ai/chat";

export const AI_MAX_MESSAGES = 40;
// Long answers (8k tokens) become history for the next question, so this must be generous.
export const AI_MAX_MESSAGE_CHARS = 40_000;
/** The UI sends only the newest messages that fit this budget (~12k tokens), keeping us inside the model's context window. */
export const AI_HISTORY_CHAR_BUDGET = 48_000;
export const AI_MAX_SYSTEM_PROMPT_CHARS = 4_000;
export const AI_MAX_OUTPUT_TOKENS = 8_192;

export interface AiChatApiRequest {
  messages: { role: "user" | "assistant"; content: string }[];
  modelId?: string;
  modelName?: string;
  systemPrompt?: string;
  temperature?: number;
  maxTokens?: number;
  topP?: number;
  json?: boolean;
}

/**
 * The response body is newline-delimited JSON (one event per line), so the UI can render tokens
 * as they arrive: `{"type":"text","text":"Hel"}` ... `{"type":"usage",...}`.
 */
export type AiChatStreamLine =
  | AiChatEvent
  | { type: "error"; code: AiErrorCode | "stream_failed" };

export const AI_CHAT_CONTENT_TYPE = "application/x-ndjson; charset=utf-8";
