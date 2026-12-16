"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { createChatMessageId } from "../lib/chat-message-id";
import { normalizeMessagesMap } from "../lib/normalize-chat-messages";
import { DUMMY_TICKETS } from "../data";
import {
  buildSeedMessages,
  SEED_CONVERSATIONS,
} from "../data/seed-conversations";
import { autoReplyKey } from "../lib/chat-auto-reply";
import { streamAgentReply } from "../lib/stream-agent-reply";
import {
  readJsonStorage,
  SUPPORT_STORAGE_KEYS,
  writeJsonStorage,
} from "../lib/storage";
import type {
  ChatMessage,
  SupportConversation,
  SupportTicket,
  TicketDraft,
} from "../types";

type MessagesMap = Record<string, ChatMessage[]>;

interface SupportContextValue {
  hydrated: boolean;
  tickets: SupportTicket[];
  conversations: SupportConversation[];
  activeConversationId: string | null;
  createTicket: (ticket: SupportTicket) => void;
  setActiveConversation: (id: string) => void;
  getMessages: (conversationId: string) => ChatMessage[];
  sendMessage: (
    conversationId: string,
    text: string,
    resolveReply: (replyKey: string) => string,
  ) => void;
  ensureWelcomeMessage: (conversationId: string, welcomeText: string) => void;
  buildTicketDraftFromConversation: (conversationId: string) => TicketDraft;
  pendingConversationId: string | null;
  streamingConversationId: string | null;
}

const SupportContext = createContext<SupportContextValue | null>(null);

function loadTickets(): SupportTicket[] {
  return readJsonStorage(SUPPORT_STORAGE_KEYS.tickets, DUMMY_TICKETS);
}

function mergeConversationCatalog(
  stored: SupportConversation[],
): SupportConversation[] {
  const seedById = new Map(SEED_CONVERSATIONS.map((item) => [item.id, item]));
  const merged = stored.map((item) => {
    const seed = seedById.get(item.id);
    if (!seed) {
      return item;
    }
    return {
      ...item,
      nameKey: seed.nameKey,
      roleKey: seed.roleKey,
      isBot: seed.isBot ?? item.isBot,
    };
  });
  for (const seed of SEED_CONVERSATIONS) {
    if (!merged.some((item) => item.id === seed.id)) {
      merged.push({ ...seed });
    }
  }
  return merged;
}

function loadConversations(): SupportConversation[] {
  const stored = readJsonStorage(
    SUPPORT_STORAGE_KEYS.conversations,
    SEED_CONVERSATIONS,
  );
  return mergeConversationCatalog(stored);
}

function loadMessages(): MessagesMap {
  return readJsonStorage(SUPPORT_STORAGE_KEYS.messages, {});
}

function loadActiveId(): string | null {
  return readJsonStorage(SUPPORT_STORAGE_KEYS.activeConversationId, null);
}

interface ActiveStream {
  agentId: string;
  signal: { cancelled: boolean };
}

export function SupportProvider({ children }: { children: ReactNode }) {
  const [tickets, setTickets] = useState<SupportTicket[]>(DUMMY_TICKETS);
  const [conversations, setConversations] =
    useState<SupportConversation[]>(SEED_CONVERSATIONS);
  const [messagesByConversation, setMessagesByConversation] =
    useState<MessagesMap>({});
  const [activeConversationId, setActiveConversationIdState] = useState<
    string | null
  >("conv-support");
  const [pendingConversationId, setPendingConversationId] = useState<
    string | null
  >(null);
  const [streamingConversationId, setStreamingConversationId] = useState<
    string | null
  >(null);
  const [hydrated, setHydrated] = useState(false);
  const replyInFlightRef = useRef<Set<string>>(new Set());
  const activeStreamRef = useRef<Map<string, ActiveStream>>(new Map());

  useEffect(() => {
    setTickets(loadTickets());
    setConversations(loadConversations());
    const storedMessages = loadMessages();
    if (Object.keys(storedMessages).length === 0) {
      setMessagesByConversation(buildSeedMessages(""));
    } else {
      setMessagesByConversation(normalizeMessagesMap(storedMessages));
    }
    setActiveConversationIdState(loadActiveId() ?? "conv-support");
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    writeJsonStorage(SUPPORT_STORAGE_KEYS.tickets, tickets);
  }, [hydrated, tickets]);

  useEffect(() => {
    if (!hydrated) return;
    writeJsonStorage(SUPPORT_STORAGE_KEYS.conversations, conversations);
  }, [hydrated, conversations]);

  useEffect(() => {
    if (!hydrated) return;
    writeJsonStorage(SUPPORT_STORAGE_KEYS.messages, messagesByConversation);
  }, [hydrated, messagesByConversation]);

  useEffect(() => {
    if (!hydrated) return;
    if (activeConversationId) {
      writeJsonStorage(
        SUPPORT_STORAGE_KEYS.activeConversationId,
        activeConversationId,
      );
    }
  }, [hydrated, activeConversationId]);

  const createTicket = useCallback((ticket: SupportTicket) => {
    setTickets((current) => [ticket, ...current]);
  }, []);

  const setActiveConversation = useCallback((id: string) => {
    setActiveConversationIdState(id);
    setConversations((current) =>
      current.map((item) =>
        item.id === id ? { ...item, unreadCount: 0 } : item,
      ),
    );
  }, []);

  const getMessages = useCallback(
    (conversationId: string) => messagesByConversation[conversationId] ?? [],
    [messagesByConversation],
  );

  const ensureWelcomeMessage = useCallback(
    (conversationId: string, welcomeText: string) => {
      setMessagesByConversation((current) => {
        const existing = current[conversationId] ?? [];
        if (existing.length > 0) {
          return current;
        }
        return {
          ...current,
          [conversationId]: [
            { id: "welcome", role: "agent", text: welcomeText },
          ],
        };
      });
    },
    [],
  );

  const sendMessage = useCallback(
    (
      conversationId: string,
      text: string,
      resolveReply: (replyKey: string) => string,
    ) => {
      const trimmed = text.trim();
      if (!trimmed) return;

      if (replyInFlightRef.current.has(conversationId)) {
        return;
      }

      const conversation = conversations.find(
        (item) => item.id === conversationId,
      );
      const useBotReply = conversation?.isBot ?? conversationId === "conv-support";

      const userMessage: ChatMessage = {
        id: createChatMessageId(),
        role: "user",
        text: trimmed,
        createdAt: new Date().toISOString(),
      };

      setMessagesByConversation((current) => {
        const thread = current[conversationId] ?? [];
        if (thread.some((item) => item.id === userMessage.id)) {
          return current;
        }
        return {
          ...current,
          [conversationId]: [...thread, userMessage],
        };
      });

      setConversations((current) =>
        current.map((item) =>
          item.id === conversationId
            ? {
                ...item,
                updatedAt: new Date().toISOString(),
                unreadCount: 0,
              }
            : item,
        ),
      );

      if (!useBotReply) {
        return;
      }

      replyInFlightRef.current.add(conversationId);
      setPendingConversationId(conversationId);
      window.setTimeout(() => {
        void (async () => {
          setPendingConversationId(null);
          const replyKey = autoReplyKey(trimmed);
          const fullText = resolveReply(replyKey);
          const agentId = createChatMessageId();

          const previousStream = activeStreamRef.current.get(conversationId);
          if (previousStream) {
            previousStream.signal.cancelled = true;
          }
          const signal = { cancelled: false };
          activeStreamRef.current.set(conversationId, { agentId, signal });

          const agentMessage: ChatMessage = {
            id: agentId,
            role: "agent",
            text: "",
            createdAt: new Date().toISOString(),
          };

          setStreamingConversationId(conversationId);
          setMessagesByConversation((current) => {
            const thread = current[conversationId] ?? [];
            if (thread.some((item) => item.id === agentId)) {
              return current;
            }
            return {
              ...current,
              [conversationId]: [...thread, agentMessage],
            };
          });
          setConversations((current) =>
            current.map((item) =>
              item.id === conversationId
                ? { ...item, updatedAt: new Date().toISOString() }
                : item,
            ),
          );

          const finalText = await streamAgentReply(
            fullText,
            (partial) => {
              const active = activeStreamRef.current.get(conversationId);
              if (
                !active ||
                active.agentId !== agentId ||
                active.signal.cancelled
              ) {
                return;
              }
              setMessagesByConversation((current) => ({
                ...current,
                [conversationId]: (current[conversationId] ?? []).map((item) =>
                  item.id === agentId ? { ...item, text: partial } : item,
                ),
              }));
            },
            signal,
          );

          const active = activeStreamRef.current.get(conversationId);
          if (active?.agentId === agentId && !signal.cancelled) {
            const settled = finalText || fullText;
            setMessagesByConversation((current) => ({
              ...current,
              [conversationId]: (current[conversationId] ?? []).map((item) =>
                item.id === agentId ? { ...item, text: settled } : item,
              ),
            }));
          }

          if (activeStreamRef.current.get(conversationId)?.agentId === agentId) {
            activeStreamRef.current.delete(conversationId);
          }
          replyInFlightRef.current.delete(conversationId);
          setStreamingConversationId((current) =>
            current === conversationId ? null : current,
          );
        })();
      }, 700);
    },
    [conversations],
  );

  const buildTicketDraftFromConversation = useCallback(
    (conversationId: string): TicketDraft => {
      const messages = messagesByConversation[conversationId] ?? [];
      const userLines = messages
        .filter((item) => item.role === "user")
        .map((item) => item.text);
      const lastUser = userLines.at(-1) ?? "";
      const transcript = messages.map((item) => `${item.role}: ${item.text}`).join("\n");
      const key = autoReplyKey(lastUser);
      const categoryMap: Record<string, TicketDraft["category"]> = {
        gpu: "compute",
        notebook: "ai",
        invoice: "billing",
        intra: "identity",
        storage: "storage",
        default: "compute",
        ticket: "compute",
      };
      return {
        subject: lastUser || undefined,
        details: transcript || undefined,
        category: categoryMap[key] ?? "compute",
        priority: "medium",
      };
    },
    [messagesByConversation],
  );

  const value = useMemo(
    () => ({
      hydrated,
      tickets,
      conversations,
      activeConversationId,
      createTicket,
      setActiveConversation,
      getMessages,
      sendMessage,
      ensureWelcomeMessage,
      buildTicketDraftFromConversation,
      pendingConversationId,
      streamingConversationId,
    }),
    [
      hydrated,
      tickets,
      conversations,
      activeConversationId,
      createTicket,
      setActiveConversation,
      getMessages,
      sendMessage,
      ensureWelcomeMessage,
      buildTicketDraftFromConversation,
      pendingConversationId,
      streamingConversationId,
    ],
  );

  return (
    <SupportContext.Provider value={value}>{children}</SupportContext.Provider>
  );
}

export function useSupportStore() {
  const ctx = useContext(SupportContext);
  if (!ctx) {
    throw new Error("useSupportStore must be used within SupportProvider");
  }
  return ctx;
}