"use client";

import { appCompactOutlineButtonClass } from "@/components/common/app-button-classes";
import { Button } from "@/components/ui/button";
import { CalendarIcon, FilterIcon } from "@/icons";
import { cn } from "@/utils";
import { useFormatter, useTranslations } from "next-intl";
import type { TokenUsageRange } from "./token-usage-data";

const RANGES: TokenUsageRange[] = ["1d", "7d", "30d"];

interface TokenUsageToolbarProps {
  range: TokenUsageRange;
  onRangeChange: (range: TokenUsageRange) => void;
  onOpenFilters: () => void;
  activeFilterCount: number;
}

export default function TokenUsageToolbar({
  range,
  onRangeChange,
  onOpenFilters,
  activeFilterCount,
}: TokenUsageToolbarProps) {
  const t = useTranslations("aiModels.tokenUsage.toolbar");
  const format = useFormatter();
  const today = format.dateTime(new Date(), { dateStyle: "medium" });

  return (
    <div className="flex w-full min-w-0 flex-col gap-3">
      <div className="flex min-w-0 flex-wrap items-center gap-2">
        <span
          className={cn(
            "inline-flex h-9 min-w-0 max-w-full items-center gap-2 rounded-md border border-gray-200 bg-white px-3 text-sm text-gray-700 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-300",
          )}
        >
          <CalendarIcon className="size-4 shrink-0 text-brand-500" aria-hidden />
          <span className="truncate">{t("dateRange", { from: today, to: today })}</span>
        </span>
        <div
          className="inline-flex h-9 items-center rounded-md border border-gray-200 bg-gray-50 p-0.5 dark:border-gray-800 dark:bg-gray-900/60"
          role="group"
          aria-label={t("rangeLabel")}
        >
          {RANGES.map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => onRangeChange(key)}
              className={cn(
                "h-8 min-w-10 rounded-md px-3 text-sm font-medium transition-colors",
                range === key
                  ? "bg-white text-brand-emphasis shadow-theme-xs dark:bg-gray-800"
                  : "text-muted-foreground-sm hover:text-gray-800 dark:hover:text-white/90",
              )}
            >
              {t(`ranges.${key}`)}
            </button>
          ))}
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className={cn(appCompactOutlineButtonClass, "h-9 gap-1.5")}
          onClick={onOpenFilters}
        >
          <FilterIcon className="size-4" />
          {t("filters")}
          {activeFilterCount > 0 ? (
            <span className="ms-0.5 rounded-full bg-brand-500 px-1.5 py-0 text-xs text-white">
              {activeFilterCount}
            </span>
          ) : null}
        </Button>
      </div>
    </div>
  );
}