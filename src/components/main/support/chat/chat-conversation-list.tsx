"use client";

import { Input } from "@/components/ui/input";
import { cn } from "@/utils";
import { useTranslations } from "next-intl";
import { useMemo, useState } from "react";
import { useSupportStore } from "../hooks/use-support-store";
import type { PresenceStatus, SupportConversation } from "../types";

const presenceClass: Record<PresenceStatus, string> = {
  online: "bg-brand-cyan-500",
  away: "bg-brand-purple-500",
  busy: "bg-brand-magenta-500",
  offline: "bg-gray-400",
};

interface ChatConversationListProps {
  activeId: string | null;
  onSelect: (id: string) => void;
}

function lastPreview(
  conversation: SupportConversation,
  messages: { text: string }[],
): string {
  const last = messages.at(-1);
  return last?.text ?? "";
}

export default function ChatConversationList({
  activeId,
  onSelect,
}: ChatConversationListProps) {
  const t = useTranslations("support.chat");
  const { conversations, getMessages, hydrated } = useSupportStore();
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return conversations;
    return conversations.filter((item) => {
      const name = t(`contacts.${item.nameKey}`).toLowerCase();
      const preview = lastPreview(item, getMessages(item.id)).toLowerCase();
      return name.includes(q) || preview.includes(q);
    });
  }, [conversations, getMessages, query, t]);

  return (
    <div className="grid h-full min-h-0 grid-rows-[auto_minmax(0,1fr)]">
      <div className="border-b border-gray-100 p-3 dark:border-gray-800">
        <Input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={t("searchPlaceholder")}
          className="h-10"
        />
      </div>
      <div
        className="custom-scrollbar min-h-0 overflow-y-auto"
        role="list"
      >
        {!hydrated ? (
          <p className="text-muted-foreground-xs p-4">{t("loading")}</p>
        ) : null}
        {filtered.map((conversation) => {
          const preview = lastPreview(conversation, getMessages(conversation.id));
          const isActive = conversation.id === activeId;
          return (
            <button
              key={conversation.id}
              type="button"
              role="listitem"
              onClick={() => onSelect(conversation.id)}
              className={cn(
                "flex w-full min-w-0 overflow-hidden gap-3 border-b border-gray-100 px-4 py-3 text-start transition-colors dark:border-gray-800",
                isActive
                  ? "bg-brand-50/60 dark:bg-brand-500/10"
                  : "hover:bg-gray-50 dark:hover:bg-white/5",
              )}
            >
              <span className="relative mt-1 flex size-10 shrink-0 items-center justify-center rounded-full bg-brand-100 text-sm font-medium text-brand-700 dark:bg-brand-500/20 dark:text-brand-200">
                {t(`contacts.${conversation.nameKey}`).slice(0, 1)}
                <span
                  className={cn(
                    "absolute end-0 bottom-0 size-2.5 rounded-full ring-2 ring-white dark:ring-gray-900",
                    presenceClass[conversation.presence],
                  )}
                />
              </span>
              <span className="min-w-0 flex-1 overflow-hidden">
                <span className="flex min-w-0 items-center justify-between gap-2">
                  <span className="min-w-0 truncate text-sm font-medium text-gray-800 dark:text-white/90">
                    {t(`contacts.${conversation.nameKey}`)}
                  </span>
                  {conversation.unreadCount > 0 ? (
                    <span className="shrink-0 rounded-full bg-brand-500 px-1.5 py-0.5 text-xs text-white">
                      {conversation.unreadCount}
                    </span>
                  ) : null}
                </span>
                {conversation.roleKey ? (
                  <span className="text-muted-foreground-xs block truncate text-xs">
                    {t(`roles.${conversation.roleKey}`)}
                  </span>
                ) : null}
                <span className="text-muted-foreground-xs mt-0.5 block truncate text-xs">
                  {preview || t("noPreview")}
                </span>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}