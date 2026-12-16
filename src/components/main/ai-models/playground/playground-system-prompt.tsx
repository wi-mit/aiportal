"use client";

import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { Textarea } from "@/components/ui/textarea";
import { ChevronDownIcon } from "@/icons";
import { cn } from "@/utils";
import { useTranslations } from "next-intl";

interface PlaygroundSystemPromptProps {
  value: string;
  onChange: (value: string) => void;
  enabled: boolean;
}

export default function PlaygroundSystemPrompt({
  value,
  onChange,
  enabled,
}: PlaygroundSystemPromptProps) {
  const t = useTranslations("aiModels.playground.systemPrompt");

  if (!enabled) {
    return null;
  }

  const count = value.length;

  return (
    <Collapsible defaultOpen={false} className="border-b border-gray-200 dark:border-gray-800">
      <CollapsibleTrigger
        className={cn(
          "flex w-full items-center justify-between gap-2 bg-gray-50/80 px-4 py-2 text-start text-sm font-medium text-gray-800 transition-colors hover:bg-brand-50/40 dark:bg-white/3 dark:text-white/90 dark:hover:bg-brand-500/10",
        )}
      >
        <span>{t("title")}</span>
        <ChevronDownIcon
          className="size-4 shrink-0 transition-transform in-data-panel-open:rotate-180"
          aria-hidden
        />
      </CollapsibleTrigger>
      <CollapsibleContent className="space-y-2 px-4 pb-3">
        <p className="text-muted-foreground-xs">{t("helper")}</p>
        <Textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          rows={3}
          placeholder={t("placeholder")}
          className="min-h-20 resize-y text-sm"
        />
        <p className="text-muted-foreground-xs">{t("example")}</p>
        <p className="text-muted-foreground-xs">{t("charCount", { count })}</p>
      </CollapsibleContent>
    </Collapsible>
  );
}