"use client";

import {
  appHeroBrandSecondaryActionClass,
  appHeroPrimaryActionClass,
} from "@/components/common/app-button-classes";
import DashboardPageHero from "@/components/common/dashboard-page-hero";
import { Button } from "@/components/ui/button";
import { Link, useRouter } from "@/i18n/navigation";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { cn } from "@/utils";
import { useEffect, useState } from "react";
import NewTicketDialog from "../new-ticket-dialog";
import { useSupportStore } from "../hooks/use-support-store";
import type { SupportTicket } from "../types";
import ChatConversationList from "./chat-conversation-list";
import ChatThread from "./chat-thread";

export default function SupportChatPage() {
  const t = useTranslations("support.chat");
  const tSupport = useTranslations("support");
  const tCommon = useTranslations("common");
  const router = useRouter();
  const searchParams = useSearchParams();
  const {
    activeConversationId,
    setActiveConversation,
    createTicket,
    buildTicketDraftFromConversation,
    hydrated,
  } = useSupportStore();
  const [mobilePane, setMobilePane] = useState<"list" | "thread">("list");
  const [ticketOpen, setTicketOpen] = useState(false);
  const [ticketDraft, setTicketDraft] = useState<
    ReturnType<typeof buildTicketDraftFromConversation>
  >();

  useEffect(() => {
    const fromQuery = searchParams.get("conversation");
    if (fromQuery && hydrated) {
      setActiveConversation(fromQuery);
      setMobilePane("thread");
    }
  }, [searchParams, hydrated, setActiveConversation]);

  const handleSelect = (id: string) => {
    setActiveConversation(id);
    setMobilePane("thread");
    router.replace(`/support/chat?conversation=${id}`);
  };

  const handleBackToList = () => {
    setMobilePane("list");
  };

  const handleRaiseTicket = () => {
    if (!activeConversationId) return;
    setTicketDraft(buildTicketDraftFromConversation(activeConversationId));
    setTicketOpen(true);
  };

  const handleCreateTicket = (ticket: SupportTicket) => {
    createTicket(ticket);
    setTicketOpen(false);
    router.push("/support");
  };

  return (
    <>
      <DashboardPageHero
        breadcrumbLabel={t("breadcrumbLabel")}
        title={t("pageTitle")}
        subtitle={t("pageSubtitle")}
        crumbs={[
          { label: tCommon("home"), href: "/" },
          { label: tSupport("crumb"), href: "/support" },
          { label: t("crumb") },
        ]}
        action={
          <div className="flex flex-wrap items-center gap-2">
            <Button
              nativeButton={false}
              className={appHeroBrandSecondaryActionClass}
              render={<Link href="/support" />}
            >
              {t("backToTickets")}
            </Button>
            <Button
              nativeButton={false}
              className={appHeroPrimaryActionClass}
              render={<Link href="/faq" />}
            >
              {tSupport("faq.crumb")}
            </Button>
          </div>
        }
      />

      <div
        className={cn(
          "support-chat-box app-surface-card grid h-full min-h-0 grid-rows-1 lg:grid-cols-[minmax(0,18rem)_minmax(0,1fr)]",
        )}
      >
        <div
          className={cn(
            "flex min-h-0 min-w-0 flex-col overflow-hidden border-e border-gray-200 dark:border-gray-800",
            mobilePane === "thread" && "max-lg:hidden",
          )}
        >
          <ChatConversationList
            activeId={activeConversationId}
            onSelect={handleSelect}
          />
        </div>
        <div
          className={cn(
            "flex min-h-0 min-w-0 flex-col overflow-hidden",
            mobilePane === "list" && "max-lg:hidden",
          )}
        >
          <ChatThread
            conversationId={activeConversationId}
            onRaiseTicket={handleRaiseTicket}
            onBack={handleBackToList}
          />
        </div>
      </div>

      <NewTicketDialog
        open={ticketOpen}
        onOpenChange={setTicketOpen}
        onCreate={handleCreateTicket}
        initialDraft={ticketDraft}
      />
    </>
  );
}