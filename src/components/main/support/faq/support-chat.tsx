"use client";

import { appPrimaryButtonClass } from "@/components/common/app-button-classes";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SendIcon } from "@/icons";
import { cn } from "@/utils";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import { streamAgentReply } from "../lib/stream-agent-reply";
import ChatBubble from "./chat-bubble";
import { autoReplyKey, CHAT_PROMPT_KEYS } from "./data";
import type { ChatMessage, SupportChatProps } from "./types";

export default function SupportChat({ className }: SupportChatProps) {
  const t = useTranslations("support.chat");
  const listRef = useRef<HTMLDivElement>(null);
  const nextId = useRef(2);
  const replyTimer = useRef<number | null>(null);
  const [input, setInput] = useState("");
  const [pending, setPending] = useState(false);
  const [streaming, setStreaming] = useState(false);
  const busy = pending || streaming;
  const [messages, setMessages] = useState<ChatMessage[]>([
    { id: "welcome", role: "agent", text: t("welcome") },
  ]);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight });
  }, [messages, pending, streaming]);

  useEffect(() => {
    return () => {
      if (replyTimer.current !== null) {
        window.clearTimeout(replyTimer.current);
      }
    };
  }, []);

  const send = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || busy) return;

    const userMessage: ChatMessage = {
      id: `u-${nextId.current++}`,
      role: "user",
      text: trimmed,
    };
    setMessages((current) => [...current, userMessage]);
    setInput("");
    setPending(true);

    replyTimer.current = window.setTimeout(() => {
      void (async () => {
        setPending(false);
        setStreaming(true);
        const replyKey = autoReplyKey(trimmed);
        const fullText = t(`replies.${replyKey}`);
        const agentId = `a-${nextId.current++}`;

        setMessages((current) => [
          ...current,
          { id: agentId, role: "agent", text: "" },
        ]);

        const finalText = await streamAgentReply(fullText, (partial) => {
          setMessages((current) =>
            current.map((item) =>
              item.id === agentId ? { ...item, text: partial } : item,
            ),
          );
        });

        if (finalText !== fullText) {
          setMessages((current) =>
            current.map((item) =>
              item.id === agentId ? { ...item, text: fullText } : item,
            ),
          );
        }

        setStreaming(false);
      })();
    }, 700);
  };

  return (
    <div
      className={cn(
        "flex min-h-96 flex-col overflow-hidden rounded-md border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/3",
        className,
      )}
    >
      <div className="border-b border-gray-100 px-4 py-3 dark:border-gray-800">
        <p className="text-sm font-medium text-gray-800 dark:text-white/90">
          {t("title")}
        </p>
        <p className="text-muted-foreground-xs mt-0.5">{t("subtitle")}</p>
      </div>

      <div
        ref={listRef}
        className="custom-scrollbar flex flex-1 flex-col gap-3 overflow-y-auto p-4"
      >
        {messages.map((message) => (
          <ChatBubble key={message.id} message={message} />
        ))}
        {pending ? (
          <p className="text-muted-foreground-xs">{t("typing")}</p>
        ) : null}
      </div>

      <div className="space-y-2 border-t border-gray-100 p-3 dark:border-gray-800">
        <div className="flex flex-wrap gap-2">
          {CHAT_PROMPT_KEYS.map((key) => (
            <button
              key={key}
              type="button"
              className="rounded-md border border-gray-200 bg-white px-2.5 py-1 text-xs text-gray-700 hover:border-brand-300 hover:bg-brand-50/50 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300 dark:hover:border-brand-500/40"
              onClick={() => send(t(`prompts.${key}`))}
            >
              {t(`prompts.${key}`)}
            </button>
          ))}
        </div>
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
