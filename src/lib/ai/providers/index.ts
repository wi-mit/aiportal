import type { AiChatProvider } from "../types";
import { openAiCompatibleProvider } from "./openai-compatible";

/**
 * Register new adapters here (one file per API style) and select one with `AI_PROVIDER`.
 * Most vendors already work through "openai-compatible", so this is only needed for APIs that
 * don't speak the OpenAI protocol.
 */
const providers: Record<string, AiChatProvider> = {
  [openAiCompatibleProvider.id]: openAiCompatibleProvider,
};

export function getAiProvider(id: string): AiChatProvider | null {
  return providers[id] ?? null;
}
