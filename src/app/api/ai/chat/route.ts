import { getAiConfig, getArabicModelOverride } from "@/lib/ai/config";
import { buildBackendSystemPrompt, isArabicOnlyModel } from "@/lib/ai/model-prompts";
import { getAiProvider } from "@/lib/ai/providers";
import { AiProviderError, type AiChatMessage, type AiErrorCode } from "@/lib/ai/types";
import {
  AI_CHAT_CONTENT_TYPE,
  AI_MAX_MESSAGE_CHARS,
  AI_MAX_MESSAGES,
  AI_MAX_OUTPUT_TOKENS,
  AI_MAX_SYSTEM_PROMPT_CHARS,
  type AiChatStreamLine,
} from "@/lib/ai/wire";
import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Upper bound for one answer, including slow large models. */
const REQUEST_TIMEOUT_MS = 5 * 60 * 1000;
const MAX_TOTAL_CHARS = 150_000;

const requestSchema = z.object({
  messages: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string().trim().min(1).max(AI_MAX_MESSAGE_CHARS),
      }),
    )
    .min(1)
    .max(AI_MAX_MESSAGES),
  modelId: z.string().max(120).optional(),
  modelName: z.string().max(120).optional(),
  systemPrompt: z.string().max(AI_MAX_SYSTEM_PROMPT_CHARS).optional(),
  temperature: z.number().min(0).max(2).optional(),
  maxTokens: z.number().int().min(1).max(AI_MAX_OUTPUT_TOKENS).optional(),
  topP: z.number().gt(0).max(1).optional(),
  json: z.boolean().optional(),
});

const STREAM_HEADERS = {
  "Content-Type": AI_CHAT_CONTENT_TYPE,
  // no-transform + X-Accel-Buffering stop proxies/ingress from buffering the stream.
  "Cache-Control": "no-store, no-transform",
  "X-Accel-Buffering": "no",
};

const ERROR_STATUS: Record<AiErrorCode, number> = {
  not_configured: 503,
  provider_auth: 502,
  provider_rate_limited: 429,
  provider_bad_request: 502,
  provider_unavailable: 502,
  timeout: 504,
};

function errorResponse(code: AiErrorCode) {
  return NextResponse.json(
    { error: code },
    { status: ERROR_STATUS[code], headers: { "Cache-Control": "no-store" } },
  );
}

export async function POST(request: NextRequest) {
  const config = getAiConfig();
  const provider = config ? getAiProvider(config.provider) : null;
  if (!config || !provider) {
    return errorResponse("not_configured");
  }

  const parsed = requestSchema.safeParse(await request.json().catch(() => null));
  const totalChars = parsed.success
    ? parsed.data.messages.reduce((sum, message) => sum + message.content.length, 0)
    : 0;
  if (!parsed.success || totalChars > MAX_TOTAL_CHARS) {
    return NextResponse.json(
      { error: "invalid_request" },
      { status: 400, headers: { "Cache-Control": "no-store" } },
    );
  }

  const { messages, modelId, modelName, systemPrompt, ...options } = parsed.data;
  // Arabic-only deployments (JAIS) can run on their own model name, set by AI_ARABIC_MODEL.
  const arabicModel = isArabicOnlyModel(modelId, modelName) ? getArabicModelOverride() : null;
  const routedConfig = arabicModel ? { ...config, model: arabicModel } : config;
  const effectiveSystemPrompt = buildBackendSystemPrompt({
    modelId,
    modelName,
    lastUserMessage: messages[messages.length - 1]?.content,
    userSystemPrompt: systemPrompt,
  });
  const chatMessages: AiChatMessage[] = [
    ...(effectiveSystemPrompt ? [{ role: "system" as const, content: effectiveSystemPrompt }] : []),
    ...messages,
  ];

  // Aborts the upstream call when the browser disconnects (Stop button) or on timeout.
  const signal = AbortSignal.any([request.signal, AbortSignal.timeout(REQUEST_TIMEOUT_MS)]);

  let events: Awaited<ReturnType<typeof provider.start>>;
  try {
    events = await provider.start(routedConfig, { messages: chatMessages, ...options }, signal);
  } catch (error) {
    const code = error instanceof AiProviderError ? error.code : "provider_unavailable";
    console.error(`[ai] ${routedConfig.provider} request failed: ${code}`, error);
    return errorResponse(code);
  }

  const encoder = new TextEncoder();
  const body = new ReadableStream<Uint8Array>({
    async start(controller) {
      const send = (line: AiChatStreamLine) => {
        controller.enqueue(encoder.encode(`${JSON.stringify(line)}\n`));
      };
      try {
        for await (const event of events) {
          send(event);
        }
      } catch (error) {
        if (!request.signal.aborted) {
          console.error(`[ai] ${config.provider} stream failed`, error);
          try {
            send({
              type: "error",
              code: signal.aborted ? "timeout" : "stream_failed",
            });
          } catch {
            // stream already closed by the client
          }
        }
      } finally {
        try {
          controller.close();
        } catch {
          // already closed
        }
      }
    },
  });

  return new Response(body, { headers: STREAM_HEADERS });
}
