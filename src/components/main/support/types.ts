export type SupportTicketStatus =
  | "open"
  | "inProgress"
  | "waiting"
  | "resolved";

export type SupportTicketPriority = "high" | "medium" | "low";

export type SupportTicketCategory =
  | "compute"
  | "ai"
  | "storage"
  | "billing"
  | "identity";

export interface SupportTicket {
  id: string;
  subjectKey: string;
  subject?: string;
  category: SupportTicketCategory;
  status: SupportTicketStatus;
  priority: SupportTicketPriority;
  resource: string;
  updatedAt: string;
}

export type ChatRole = "user" | "agent";

export interface ChatMessage {
  id: string;
  role: ChatRole;
  text: string;
  createdAt?: string;
}

export type PresenceStatus = "online" | "away" | "busy" | "offline";

export interface SupportConversation {
  id: string;
  nameKey: string;
  roleKey?: string;
  presence: PresenceStatus;
  updatedAt: string;
  unreadCount: number;
  isBot?: boolean;
}

export interface TicketDraft {
  subject?: string;
  resource?: string;
  details?: string;
  category?: SupportTicketCategory;
  priority?: SupportTicketPriority;
}

export interface NewTicketDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreate: (ticket: SupportTicket) => void;
  initialDraft?: TicketDraft;
}

export interface SupportContactCardProps {
  email: string;
  team: string;
}
