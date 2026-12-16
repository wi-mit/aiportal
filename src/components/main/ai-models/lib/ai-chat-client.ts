import type { AiErrorCode } from "@/lib/ai/types";
import {
  AI_CHAT_API_PATH,
  type AiChatApiRequest,
  type AiChatStreamLine,
} from "@/lib/ai/wire";

export type AiChatClientErrorCode =
  | AiErrorCode
  | "stream_failed"
  | "invalid_request"
  | "pin_required"
  | "network";

export class AiChatClientError extends Error {
  constructor(readonly code: AiChatClientErrorCode) {
    super(code);
    this.name = "AiChatClientError";
  }
}

export interface AiChatUsage {
  inputTokens: number;
  outputTokens: number;
}

interface StreamAiChatOptions {
  request: AiChatApiRequest;
  signal: AbortSignal;
  /** Called with each new piece of text as soon as it arrives. */
  onText: (chunk: string) => void;
}

async function readErrorCode(response: Response): Promise<AiChatClientErrorCode> {
  if (response.status === 401) {
    return "pin_required";
  }
  const data = (await response.json().catch(() => null)) as { error?: string } | null;
  return (data?.error as AiChatClientErrorCode | undefined) ?? "provider_unavailable";
}

/**
 * Sends a chat to the app's own `/api/ai/chat` route and streams the answer.
 * Resolves with token usage when the provider reports it. An aborted request rejects with an
 * `AbortError` (the caller treats that as "stopped by user", not as a failure).
 */
export async function streamAiChat({
  request,
  signal,
  onText,
}: StreamAiChatOptions): Promise<AiChatUsage | null> {
  let response: Response;
  try {
    response = await fetch(AI_CHAT_API_PATH, {
      method: "POST",
      signal,
      credentials: "same-origin",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(request),
    });
  } catch (error) {
    if (signal.aborted) {
      throw error;
    }
    throw new AiChatClientError("network");
  }

  if (!response.ok || !response.body) {
    throw new AiChatClientError(await readErrorCode(response));
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let usage: AiChatUsage | null = null;

  const handleLine = (raw: string) => {
    if (!raw.trim()) {
      return;
    }
    let line: AiChatStreamLine;
    try {
      line = JSON.parse(raw) as AiChatStreamLine;
    } catch {
      return;
    }
    if (line.type === "text") {
      onText(line.text);
    } else if (line.type === "usage") {
      usage = { inputTokens: line.inputTokens, outputTokens: line.outputTokens };
    } else if (line.type === "error") {
      throw new AiChatClientError(line.code);
    }
  };

  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) {
        break;
      }
      buffer += decoder.decode(value, { stream: true });
      let newline = buffer.indexOf("\n");
      while (newline !== -1) {
        handleLine(buffer.slice(0, newline));
        buffer = buffer.slice(newline + 1);
        newline = buffer.indexOf("\n");
      }
    }
    handleLine(buffer);
  } catch (error) {
    if (signal.aborted || error instanceof AiChatClientError) {
      throw error;
    }
    throw new AiChatClientError("network");
  }

  return usage;
}
