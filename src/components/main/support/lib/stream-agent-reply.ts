import { streamTypeText } from "@/components/main/ai-models/lib/playground-simulator";

/** Reveal support agent text character-by-character (same behavior as AI playground). */
export async function streamAgentReply(
  fullText: string,
  onPartial: (visibleText: string) => void,
  signal: { cancelled: boolean } = { cancelled: false },
): Promise<string> {
  return streamTypeText(fullText, onPartial, signal, { streaming: true });
}