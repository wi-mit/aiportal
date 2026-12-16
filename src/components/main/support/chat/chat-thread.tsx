"use client";

import { appPrimaryButtonClass } from "@/components/common/app-button-classes";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SendIcon, TicketIcon } from "@/icons";
import { cn } from "@/utils";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import { CHAT_PROMPT_KEYS } from "../lib/chat-auto-reply";
import { useSupportStore } from "../hooks/use-support-store";
import ChatBubble from "./chat-bubble";

interface ChatThreadProps {
  conversationId: string | null;
  onRaiseTicket: () => void;
  onBack?: () => void;
}

export default function ChatThread({
  conversationId,
  onRaiseTicket,
  onBack,
}: ChatThreadProps) {
  const t = useTranslations("support.chat");
  const tCommon = useTranslations("common");
  const {
    getMessages,
    sendMessage,
    ensureWelcomeMessage,
    pendingConversationId,
    streamingConversationId,
    conversations,
  } = useSupportStore();
  const listRef = useRef<HTMLDivElement>(null);
  const [input, setInput] = useState("");

  const conversation = conversations.find((item) => item.id === conversationId);
  const messages = conversationId ? getMessages(conversationId) : [];
  const pending = pendingConversationId === conversationId;
  const streaming = streamingConversationId === conversationId;
  const busy = pending || streaming;
  const isBot = conversation?.isBot ?? conversationId === "conv-support";

  useEffect(() => {
    if (conversationId === "conv-support") {
      ensureWelcomeMessage(conversationId, t("welcome"));
    }
  }, [conversationId, ensureWelcomeMessage, t]);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight });
  }, [messages, pending, streaming]);

  if (!conversationId || !conversation) {
    return (
      <div className="flex h-full min-h-0 items-center justify-center p-8">
        <p className="text-muted-foreground-sm">{t("selectConversation")}</p>
      </div>
    );
  }

  const resolveReply = (replyKey: string) =>
    t(`replies.${replyKey}` as "replies.gpu");

  const send = (text: string) => {
    if (!conversationId || busy) return;
    const trimmed = text.trim();
    if (!trimmed) return;
    sendMessage(conversationId, trimmed, resolveReply);
    setInput("");
  };

  return (
    <div className="grid h-full min-h-0 grid-rows-[auto_minmax(0,1fr)_auto] overflow-hidden">
      <div className="flex min-w-0 flex-wrap items-center justify-between gap-2 border-b border-gray-100 px-4 py-3 dark:border-gray-800">
        <div className="flex min-w-0 items-center gap-2">
          {onBack ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="lg:hidden"
              onClick={onBack}
            >
              {tCommon("back")}
            </Button>
          ) : null}
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-gray-800 dark:text-white/90">
              {t(`contacts.${conversation.nameKey}`)}
            </p>
            {conversation.roleKey ? (
              <p className="text-muted-foreground-xs truncate">{t(`roles.${conversation.roleKey}`)}</p>
            ) : null}
          </div>
        </div>
        <Button
          type="button"
          size="sm"
          variant="brandOutline"
          onClick={onRaiseTicket}
        >
          <TicketIcon className="size-4" />
          {t("raiseTicket")}
        </Button>
      </div>

      <div
        ref={listRef}
        className="custom-scrollbar min-h-0 overflow-y-auto overscroll-contain p-4"
      >
        <div className="flex flex-col gap-3">
          {messages.length === 0 ? (
            <p className="text-muted-foreground-xs">{t("noMessages")}</p>
          ) : null}
          {messages.map((message) => (
            <ChatBubble key={message.id} message={message} />
          ))}
          {pending ? (
            <p className="text-muted-foreground-xs">{t("typing")}</p>
          ) : null}
        </div>
      </div>

      <div className="space-y-2 border-t border-gray-100 p-3 dark:border-gray-800">
        {isBot ? (
          <div className="flex flex-wrap gap-2">
            {CHAT_PROMPT_KEYS.map((key) => (
              <button
                key={key}
                type="button"
                className="rounded-md border border-gray-200 bg-white px-2.5 py-1 text-xs text-gray-700 hover:border-brand-300 hover:bg-brand-50/50 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300 dark:hover:border-brand-500/40"
                disabled={busy}
                onClick={() => send(t(`prompts.${key}`))}
              >
                {t(`prompts.${key}`)}
              </button>
            ))}
          </div>
        ) : null}
        <form
          className="flex items-center gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            send(input);
          }}
        >
          <Input
            value={input}
            onChange={(event) => setInput(event.target.value)}
            placeholder={t("placeholder")}
            disabled={busy}
            className="h-10"
          />
          <Button
            type="submit"
            size="sm"
            className={cn(appPrimaryButtonClass, "h-10 min-w-10 px-3")}
            disabled={busy || !input.trim()}
            aria-label={t("send")}
          >
            <SendIcon className="size-4" />
          </Button>
        </form>
      </div>
    </div>
  );
}