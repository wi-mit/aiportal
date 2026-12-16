import type { FaqItemId } from "./types";

export const FAQ_ITEM_IDS: readonly FaqItemId[] = [
  "gpuQuota",
  "notebookStart",
  "modelService",
  "managedAi",
  "fileSystem",
  "invoice",
  "entraId",
] as const;

export { autoReplyKey, CHAT_PROMPT_KEYS } from "../lib/chat-auto-reply";