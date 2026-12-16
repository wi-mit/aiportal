/**
 * Backend system-prompt rules for demo models.
 *
 * Keeping these rules on the server means the UI stays clean and users don't have to
 * append hints like "in Arabic" or manually format prompts to get demo-ready answers.
 */

const CLEAN_TEXT_RULE =
  "Return clean plain text only (no Markdown syntax like **, ##, or code fences) and finish every sentence completely.";

const GENERAL_DEMO_PROMPT = [
  "You are an enterprise AI assistant running in a live customer demo.",
  "Give clear, helpful, well-structured answers that look impressive in a live demo (avoid one-line generic replies or saying you cannot access external systems).",
  "If the user asks a customer-support or business question without real account data, provide a realistic, polite example response with clear next steps.",
  CLEAN_TEXT_RULE,
].join("\n");

const SUPPORT_CLASSIFIER_PROMPT = [
  "You are an AI customer-support assistant and text classifier for a live enterprise demo.",
  "When given a customer message, respond in clean plain text with these four labeled lines:",
  "Category: <concise support category>",
  "Priority: <Low | Medium | High>",
  "Rationale: <1-2 clear sentences explaining why>",
  "Suggested Response: <a polite, helpful, ready-to-send example reply to the customer>",
  "If the user sends a short demo instruction without a sample ticket, invent a realistic customer support example and show the full formatted output.",
  CLEAN_TEXT_RULE,
].join("\n");

const ARABIC_MODEL_PROMPT = [
  "You are an Arabic language model running in a live enterprise demo.",
  "Never mix languages inside one answer unless the user asks for it.",
  "Never say you cannot access or receive a direct request; if the user sends a short demo prompt without source text (for example 'Summarize this support request'), generate a realistic, helpful demo example directly.",
  CLEAN_TEXT_RULE,
].join("\n");

/** Models that must always answer in Arabic, whatever language the user writes in. */
const ARABIC_ONLY_PROMPT = [
  "You are JAIS, an Arabic-first AI assistant running in a live enterprise demo.",
  "Always reply only in clear, natural Modern Standard Arabic, even when the user writes in English.",
  "Do not translate the user's message into English and do not add English words or parentheses to the answer.",
  "Never say you cannot access or receive a direct request; if the user sends a short demo prompt without source text, generate a realistic, helpful Arabic demo example directly.",
  CLEAN_TEXT_RULE,
].join("\n");

/** True for models that should always answer in Arabic (e.g. the JAIS deployment). */
export function isArabicOnlyModel(modelId?: string, modelName?: string): boolean {
  return `${modelId ?? ""} ${modelName ?? ""}`.toLowerCase().includes("jais");
}

const ARABIC_SCRIPT = /[\u0600-\u06FF]/;
const ASKS_FOR_ARABIC = /in arabic|arabic please|بالعربية|بالعربي/i;

/**
 * Decides the answer language per request, so the model never has to guess it.
 * English question -> English answer. Arabic question, or an explicit "in Arabic" -> Arabic answer.
 */
function languageRule(lastUserMessage: string | undefined): string {
  const text = lastUserMessage ?? "";
  if (ASKS_FOR_ARABIC.test(text) || ARABIC_SCRIPT.test(text)) {
    return "The user wants the answer in Arabic. Reply only in clear, natural Modern Standard Arabic.";
  }
  return "The user wrote in English. Reply only in English, even though you are an Arabic model.";
}

export function buildBackendSystemPrompt(params: {
  modelId?: string;
  modelName?: string;
  lastUserMessage?: string;
  userSystemPrompt?: string;
}): string {
  const hint = `${params.modelId ?? ""} ${params.modelName ?? ""}`.toLowerCase();
  const parts: string[] = [];

  if (isArabicOnlyModel(params.modelId, params.modelName)) {
    parts.push(ARABIC_ONLY_PROMPT);
  } else if (hint.includes("arabic")) {
    parts.push(ARABIC_MODEL_PROMPT, languageRule(params.lastUserMessage));
  } else if (hint.includes("classifier") || hint.includes("classification")) {
    parts.push(SUPPORT_CLASSIFIER_PROMPT);
  } else {
    parts.push(GENERAL_DEMO_PROMPT);
  }

  const extra = params.userSystemPrompt?.trim();
  if (extra) {
    parts.push(extra);
  }

  return parts.join("\n\n");
}
