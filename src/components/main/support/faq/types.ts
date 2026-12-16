export type FaqItemId =
  | "gpuQuota"
  | "notebookStart"
  | "modelService"
  | "managedAi"
  | "fileSystem"
  | "invoice"
  | "entraId";

export type ChatRole = "user" | "agent";

export interface ChatMessage {
  id: string;
  role: ChatRole;
  text: string;
}

export interface FaqAccordionProps {
  itemIds: readonly FaqItemId[];
}

export interface ChatBubbleProps {
  message: ChatMessage;
}

export interface SupportChatProps {
  className?: string;
}