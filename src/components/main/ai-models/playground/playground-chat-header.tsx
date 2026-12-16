"use client";

import { appBrandOutlineButtonClass, appCompactOutlineButtonClass } from "@/components/common/app-button-classes";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ChatIcon, CopyIcon } from "@/icons";
import { cn } from "@/utils";
import { useTranslations } from "next-intl";
import type { AiModel } from "../mock/types";

interface PlaygroundChatHeaderProps {
  model: AiModel;
  interfaceLabel: string;
  onNewConversation: () => void;
  onApiUsage: () => void;
  apiUsageLabel?: string;
  className?: string;
}

export default function PlaygroundChatHeader({
  model,
  interfaceLabel,
  onNewConversation,
  onApiUsage,
  apiUsageLabel,
  className,
}: PlaygroundChatHeaderProps) {
  const t = useTranslations("aiModels.playground.chatHeader");

  async function copyModelId() {
    await navigator.clipboard.writeText(model.id);
  }

  return (
    <header
      className={cn(
        "flex flex-wrap items-center justify-between gap-3 border-b border-gray-200 px-4 py-2.5 dark:border-gray-800",
        className,
      )}
    >
      <div className="flex min-w-0 flex-wrap items-center gap-2">
        <ChatIcon className="size-5 shrink-0 text-brand-500" aria-hidden />
        <span className="text-sm font-semibold text-brand-emphasis">{t("chat")}</span>
        <span
          className="hidden h-4 w-px bg-gray-200 sm:block dark:bg-gray-700"
          aria-hidden
        />
        <span className="truncate text-sm font-semibold text-gray-900 dark:text-white/90">
          {model.name}
        </span>
        <Badge variant="light" color="gray" size="sm" className="rounded-full font-normal">
          {interfaceLabel}
        </Badge>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="h-8 px-2 text-gray-500 hover:text-brand-500"
          onClick={() => void copyModelId()}
          title={t("copyModelId")}
        >
          <CopyIcon className="size-3.5" />
          <span className="sr-only">{t("copyModelId")}</span>
        </Button>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          className={cn(appCompactOutlineButtonClass, "h-9")}
          onClick={onApiUsage}
        >
          {apiUsageLabel ?? t("apiUsage")}
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className={cn(appBrandOutlineButtonClass, "h-9")}
          onClick={onNewConversation}
        >
          {t("newConversation")}
        </Button>
      </div>
    </header>
  );
}