import type { ChatMessage, SupportConversation } from "../types";

export const SEED_CONVERSATIONS: SupportConversation[] = [
  {
    id: "conv-support",
    nameKey: "gitexSupport",
    roleKey: "supportAgent",
    presence: "online",
    updatedAt: new Date().toISOString(),
    unreadCount: 0,
    isBot: true,
  },
  {
    id: "conv-gpu",
    nameKey: "teamDesign",
    roleKey: "designer",
    presence: "online",
    updatedAt: "2026-11-28T10:00:00.000Z",
    unreadCount: 2,
  },
  {
    id: "conv-notebook",
    nameKey: "teamEngineering",
    roleKey: "engineer",
    presence: "online",
    updatedAt: "2026-11-28T09:15:00.000Z",
    unreadCount: 0,
  },
  {
    id: "conv-billing",
    nameKey: "teamFinance",
    roleKey: "finance",
    presence: "busy",
    updatedAt: "2026-11-27T14:00:00.000Z",
    unreadCount: 0,
  },
];

export function buildSeedMessages(
  welcomeText: string,
): Record<string, ChatMessage[]> {
  return {
    "conv-support": [{ id: "w-support", role: "agent", text: welcomeText }],
    "conv-gpu": [
      {
        id: "m-gpu-1",
        role: "agent",
        text: "Can you preview the updated console layout?",
      },
    ],
    "conv-notebook": [
      {
        id: "m-nb-1",
        role: "agent",
        text: "Need a window tomorrow to review a notebook run.",
      },
    ],
    "conv-billing": [
      {
        id: "m-bill-1",
        role: "agent",
        text: "The billing FAQ draft is ready for review.",
      },
    ],
  };
}