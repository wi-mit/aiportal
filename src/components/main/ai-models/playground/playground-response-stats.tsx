"use client";

import { useClientBillingCurrency } from "@/components/main/billing/hooks/use-client-billing-currency";
import { formatUsdDemoAmount } from "@/components/main/billing/lib/money";
import { useTranslations } from "next-intl";
import type { SimulatedUsageStats } from "../mock/types";
import { cn } from "@/utils";

interface PlaygroundResponseStatsProps {
  stats: SimulatedUsageStats | null;
  modelName?: string;
  /** Single-column metrics (narrow deployment playground column). */
  compact?: boolean;
}

export default function PlaygroundResponseStats({
  stats,
  modelName,
  compact = false,
}: PlaygroundResponseStatsProps) {
  const t = useTranslations("aiModels.playground.stats");
  const currency = useClientBillingCurrency();

  if (!stats) {
    return (
      <div className="min-w-0 rounded-md border border-dashed border-gray-200 bg-gray-50/50 px-3 py-6 text-center dark:border-gray-700 dark:bg-gray-900/20">
        <p className="text-pretty text-muted-foreground-sm">{t("empty")}</p>
      </div>
    );
  }

  const items = [
    { label: t("inputTokens"), value: String(stats.inputTokens) },
    { label: t("outputTokens"), value: String(stats.outputTokens) },
    { label: t("totalTokens"), value: String(stats.totalTokens) },
    { label: t("responseTime"), value: `${stats.responseTimeMs} ms` },
    {
      label: t("estimatedCost"),
      value: formatUsdDemoAmount(stats.estimatedCostUsd, currency),
    },
  ];

  return (
    <div className="min-w-0 space-y-3">
      <p className="text-xs font-semibold text-brand-cyan-700 dark:text-brand-cyan-300">
        {t("simulatedLabel")}
      </p>
      {modelName ? (
        <p className="min-w-0 text-xs font-medium text-muted-foreground">
          {t("model")}:{" "}
          <span className="text-gray-800 dark:text-gray-200">{modelName}</span>
        </p>
      ) : null}
      <div className={cn("grid min-w-0 gap-2", compact ? "grid-cols-1" : "grid-cols-2")}>
        {items.map((item) => (
          <div
            key={item.label}
            className={cn(
              "min-w-0 rounded-md border border-gray-200 bg-gray-50/80 px-3 py-2.5 dark:border-gray-800 dark:bg-gray-900/40",
              compact && "px-2.5",
            )}
          >
            <p className="text-pretty text-muted-foreground-xs">{item.label}</p>
            <p className="mt-0.5 text-sm font-semibold break-words text-gray-800 dark:text-white/90">
              {item.value}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}