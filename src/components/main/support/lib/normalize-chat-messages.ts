import type { ChatMessage } from "../types";
import { createChatMessageId } from "./chat-message-id";

/** Ensures stable React keys when legacy or corrupted storage reused message ids. */
export function normalizeChatMessages(
  messages: readonly ChatMessage[],
): ChatMessage[] {
  const seen = new Set<string>();
  return messages.map((message) => {
    if (!seen.has(message.id)) {
      seen.add(message.id);
      return message;
    }
    let id = createChatMessageId();
    while (seen.has(id)) {
      id = createChatMessageId();
    }
    seen.add(id);
    return { ...message, id };
  });
}

export function normalizeMessagesMap(
  map: Record<string, ChatMessage[]>,
): Record<string, ChatMessage[]> {
  return Object.fromEntries(
    Object.entries(map).map(([conversationId, messages]) => [
      conversationId,
      normalizeChatMessages(messages),
    ]),
  );
}