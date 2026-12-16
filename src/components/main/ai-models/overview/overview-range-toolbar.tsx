"use client";

import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/utils";
import { useTranslations } from "next-intl";
import type { OverviewRange } from "./overview-data";

const RANGE_KEYS: OverviewRange[] = ["live", "1h", "24h", "7d", "30d", "90d"];

interface OverviewRangeToolbarProps {
  range: OverviewRange;
  onRangeChange: (range: OverviewRange) => void;
  snapshotLabel: string;
}

export default function OverviewRangeToolbar({
  range,
  onRangeChange,
  snapshotLabel,
}: OverviewRangeToolbarProps) {
  const t = useTranslations("aiModels.overview");

  return (
    <div
      className={cn(
        "mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between",
      )}
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
        <p className="shrink-0 text-sm font-semibold text-gray-800 dark:text-white/90">
          {t("timeRangeLabel")}
        </p>
        <Tabs
          value={range}
          onValueChange={(v) => v && onRangeChange(v as OverviewRange)}
          className="gap-0"
        >
          <TabsList className="h-10 w-full min-w-0 flex-wrap justify-start rounded-md bg-gray-100 p-1 sm:w-fit dark:bg-gray-900/60">
            {RANGE_KEYS.map((key) => (
              <TabsTrigger
                key={key}
                value={key}
                className={cn(
                  "h-8 min-w-11 rounded-md px-3.5 text-sm font-medium text-gray-500",
                  "data-active:font-semibold data-active:text-brand-500",
                  "dark:text-gray-400 dark:data-active:text-brand-400",
                )}
              >
                {t(`ranges.${key}`)}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
      </div>

      <p className="text-muted-foreground-xs sm:text-end">
        <span className="font-medium text-gray-700 dark:text-gray-300">
          {t("snapshot")}
        </span>
        {": "}
        {snapshotLabel}
      </p>
    </div>
  );
}