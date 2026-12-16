import { z } from "zod";
import {
  CUSTOMER_SUPPORT_CATEGORIES,
  isCustomerSupportCategory,
} from "./support-categories";
import {
  getMlInferenceApiBase,
  getMlInferenceApiKey,
  getMlInferenceModelId,
} from "./config";

const classificationSchema = z.object({
  category: z.string().min(1),
  explanation: z.string().optional(),
});

export type SupportTextClassificationResult = {
  requestId: string;
  category: string;
  explanation?: string;
  modelId: string;
  modelSource: "external_provider";
  responseTimeMs: number;
  usage?: { inputTokens: number; outputTokens: number; totalTokens: number };
  raw: { category: string; explanation?: string };
};

export type SupportTextClassificationErrorCode =
  | "not_configured"
  | "validation"
  | "provider_error"
  | "timeout"
  | "invalid_response"
  | "rate_limited"
  | "unauthorized";

export class SupportTextClassificationError extends Error {
  constructor(
    public code: SupportTextClassificationErrorCode,
    message: string,
    public status = 500,
  ) {
    super(message);
    this.name = "SupportTextClassificationError";
  }
}

const SYSTEM_PROMPT = `You classify customer support messages into exactly one category.
Respond with JSON only, no markdown, using this shape: {"category":"<one category>","explanation":"<brief reason>"}.
The category MUST be exactly one of: ${CUSTOMER_SUPPORT_CATEGORIES.join(", ")}.`;

const MAX_INPUT_CHARS = 4000;
const REQUEST_TIMEOUT_MS = 45_000;

export function validateSupportInputText(input: string): string {
  const trimmed = input.trim();
  if (!trimmed) {
    throw new SupportTextClassificationError("validation", "Customer message is required.", 400);
  }
  if (trimmed.length > MAX_INPUT_CHARS) {
    throw new SupportTextClassificationError(
      "validation",
      `Customer message must be at most ${MAX_INPUT_CHARS} characters.`,
      400,
    );
  }
  return trimmed;
}

export async function classifySupportCustomerText(
  inputText: string,
): Promise<SupportTextClassificationResult> {
  const apiKey = getMlInferenceApiKey();
  if (!apiKey) {
    throw new SupportTextClassificationError(
      "not_configured",
      "No inference API credentials are configured on the server.",
      503,
    );
  }

  const text = validateSupportInputText(inputText);
  const modelId = getMlInferenceModelId();
  const base = getMlInferenceApiBase();
  const requestId = crypto.randomUUID();
  const started = Date.now();

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  let response: Response;
  try {
    response = await fetch(`${base}/v1/chat/completions`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: modelId,
        temperature: 0,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          { role: "user", content: text },
        ],
      }),
      signal: controller.signal,
    });
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") {
      throw new SupportTextClassificationError("timeout", "Inference request timed out.", 504);
    }
    throw new SupportTextClassificationError(
      "provider_error",
      "Unable to reach the inference provider.",
      502,
    );
  } finally {
    clearTimeout(timeout);
  }

  const responseTimeMs = Date.now() - started;

  if (response.status === 401 || response.status === 403) {
    throw new SupportTextClassificationError(
      "unauthorized",
      "Inference provider rejected the server credentials.",
      502,
    );
  }
  if (response.status === 429) {
    throw new SupportTextClassificationError(
      "rate_limited",
      "Inference request limit reached. Try again shortly.",
      429,
    );
  }
  if (!response.ok) {
    throw new SupportTextClassificationError(
      "provider_error",
      "Inference provider returned an error.",
      502,
    );
  }

  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    throw new SupportTextClassificationError(
      "invalid_response",
      "Inference provider returned an unreadable response.",
      502,
    );
  }

  const content = extractAssistantContent(payload);
  if (!content) {
    throw new SupportTextClassificationError(
      "invalid_response",
      "Inference provider response did not include model output.",
      502,
    );
  }

  let parsed: z.infer<typeof classificationSchema>;
  try {
    parsed = classificationSchema.parse(JSON.parse(content));
  } catch {
    throw new SupportTextClassificationError(
      "invalid_response",
      "Model output was not valid classification JSON.",
      502,
    );
  }

  if (!isCustomerSupportCategory(parsed.category)) {
    throw new SupportTextClassificationError(
      "invalid_response",
      "Model returned a category outside the allowed schema.",
      502,
    );
  }

  const usage = extractUsage(payload);

  return {
    requestId,
    category: parsed.category,
    explanation: parsed.explanation?.trim() || undefined,
    modelId,
    modelSource: "external_provider",
    responseTimeMs,
    usage,
    raw: {
      category: parsed.category,
      explanation: parsed.explanation?.trim() || undefined,
    },
  };
}

function extractAssistantContent(payload: unknown): string | null {
  if (!payload || typeof payload !== "object") {
    return null;
  }
  const choices = (payload as { choices?: unknown }).choices;
  if (!Array.isArray(choices) || !choices[0]) {
    return null;
  }
  const message = (choices[0] as { message?: { content?: unknown } }).message;
  const content = message?.content;
  return typeof content === "string" ? content : null;
}

function extractUsage(
  payload: unknown,
): { inputTokens: number; outputTokens: number; totalTokens: number } | undefined {
  if (!payload || typeof payload !== "object") {
    return undefined;
  }
  const usage = (payload as { usage?: Record<string, unknown> }).usage;
  if (!usage) {
    return undefined;
  }
  const inputTokens = Number(usage.prompt_tokens ?? usage.input_tokens ?? 0);
  const outputTokens = Number(usage.completion_tokens ?? usage.output_tokens ?? 0);
  const totalTokens = Number(usage.total_tokens ?? inputTokens + outputTokens);
  if (!inputTokens && !outputTokens) {
    return undefined;
  }
  return { inputTokens, outputTokens, totalTokens };
}