const DEFAULT_BASE = "https://api.openai.com";

export function getMlInferenceApiKey(): string | undefined {
  return process.env.ML_INFERENCE_API_KEY?.trim() || process.env.OPENAI_API_KEY?.trim() || undefined;
}

export function getMlInferenceApiBase(): string {
  const raw =
    process.env.ML_INFERENCE_API_BASE?.trim() ||
    process.env.OPENAI_API_BASE?.trim() ||
    DEFAULT_BASE;
  return raw.replace(/\/$/, "");
}

export function getMlInferenceModelId(): string {
  return (
    process.env.ML_INFERENCE_MODEL?.trim() ||
    process.env.OPENAI_MODEL?.trim() ||
    "gpt-4o-mini"
  );
}

export function isMlInferenceConfigured(): boolean {
  return Boolean(getMlInferenceApiKey());
}

export function getMlInferenceProviderLabel(): string {
  const base = getMlInferenceApiBase().toLowerCase();
  if (base.includes("openai.com")) {
    return "OpenAI-compatible";
  }
  return "Configured inference provider";
}