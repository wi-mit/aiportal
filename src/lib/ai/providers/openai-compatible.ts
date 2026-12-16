import {
  AiProviderError,
  type AiChatEvent,
  type AiChatProvider,
  type AiChatRequest,
  type AiProviderConfig,
} from "../types";

interface ChatCompletionChunk {
  choices?: { delta?: { content?: string | null } }[];
  usage?: { prompt_tokens?: number; completion_tokens?: number } | null;
}

/** OpenAI's newer models reject `max_tokens`; everyone else still expects it. */
function maxTokensField(baseUrl: string): "max_tokens" | "max_completion_tokens" {
  try {
    return new URL(baseUrl).hostname === "api.openai.com"
      ? "max_completion_tokens"
      : "max_tokens";
  } catch {
    return "max_tokens";
  }
}

function buildBody(config: AiProviderConfig, request: AiChatRequest) {
  const body: Record<string, unknown> = {
    model: config.model,
    messages: request.messages,
    stream: true,
    stream_options: { include_usage: true },
  };
  if (request.temperature !== undefined) {
    body.temperature = request.temperature;
  }
  if (request.topP !== undefined) {
    body.top_p = request.topP;
  }
  if (request.maxTokens !== undefined) {
    body[maxTokensField(config.baseUrl)] = request.maxTokens;
  }
  if (request.json) {
    body.response_format = { type: "json_object" };
  }
  return body;
}

function errorFromStatus(status: number): AiProviderError {
  if (status === 401 || status === 403) {
    return new AiProviderError("provider_auth");
  }
  if (status === 429) {
    return new AiProviderError("provider_rate_limited");
  }
  if (status === 400 || status === 404 || status === 422) {
    return new AiProviderError("provider_bad_request");
  }
  return new AiProviderError("provider_unavailable");
}

async function* readEvents(body: ReadableStream<Uint8Array>): AsyncGenerator<AiChatEvent> {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) {
        break;
      }
      buffer += decoder.decode(value, { stream: true });

      let newline = buffer.indexOf("\n");
      while (newline !== -1) {
        const line = buffer.slice(0, newline).trim();
        buffer = buffer.slice(newline + 1);
        newline = buffer.indexOf("\n");

        if (!line.startsWith("data:")) {
          continue;
        }
        const data = line.slice(5).trim();
        if (data === "[DONE]") {
          return;
        }

        let chunk: ChatCompletionChunk;
        try {
          chunk = JSON.parse(data) as ChatCompletionChunk;
        } catch {
          continue;
        }

        const text = chunk.choices?.[0]?.delta?.content;
        if (text) {
          yield { type: "text", text };
        }
        if (chunk.usage) {
          yield {
            type: "usage",
            inputTokens: chunk.usage.prompt_tokens ?? 0,
            outputTokens: chunk.usage.completion_tokens ?? 0,
          };
        }
      }
    }
  } finally {
    reader.releaseLock();
  }
}

/** Works with Ollama, vLLM, OpenAI, Gemini, Anthropic, Groq, OpenRouter and other OpenAI-style APIs. */
export const openAiCompatibleProvider: AiChatProvider = {
  id: "openai-compatible",

  async start(config, request, signal) {
    let response: Response;
    try {
      response = await fetch(`${config.baseUrl}/chat/completions`, {
        method: "POST",
        signal,
        cache: "no-store",
        headers: {
          "Content-Type": "application/json",
          Accept: "text/event-stream",
          ...(config.apiKey ? { Authorization: `Bearer ${config.apiKey}` } : {}),
        },
        body: JSON.stringify(buildBody(config, request)),
      });
    } catch (error) {
      if (signal.aborted) {
        throw new AiProviderError("timeout");
      }
      throw new AiProviderError(
        "provider_unavailable",
        error instanceof Error ? error.message : undefined,
      );
    }

    if (!response.ok || !response.body) {
      throw errorFromStatus(response.status);
    }
    return readEvents(response.body);
  },
};
