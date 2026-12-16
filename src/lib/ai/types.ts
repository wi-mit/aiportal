export type AiChatRole = "system" | "user" | "assistant";

export interface AiChatMessage {
  role: AiChatRole;
  content: string;
}

export interface AiChatRequest {
  messages: AiChatMessage[];
  temperature?: number;
  maxTokens?: number;
  topP?: number;
  /** Ask the model for a JSON object reply. */
  json?: boolean;
}

export type AiChatEvent =
  | { type: "text"; text: string }
  | { type: "usage"; inputTokens: number; outputTokens: number };

/** Why a provider call failed. Safe to show to the client (never contains upstream bodies or keys). */
export type AiErrorCode =
  | "not_configured"
  | "provider_auth"
  | "provider_rate_limited"
  | "provider_bad_request"
  | "provider_unavailable"
  | "timeout";

export class AiProviderError extends Error {
  constructor(
    readonly code: AiErrorCode,
    message?: string,
  ) {
    super(message ?? code);
    this.name = "AiProviderError";
  }
}

export interface AiProviderConfig {
  /** Registry key, e.g. "openai-compatible". */
  provider: string;
  baseUrl: string;
  model: string;
  apiKey: string | null;
}

/**
 * One adapter per API style. To support a new vendor, implement this and register it in
 * `providers/index.ts`. `start` makes the upstream request first (so failures surface as a
 * proper error before any bytes are streamed) and returns the stream of events.
 */
export interface AiChatProvider {
  readonly id: string;
  start(
    config: AiProviderConfig,
    request: AiChatRequest,
    signal: AbortSignal,
  ): Promise<AsyncIterable<AiChatEvent>>;
}
