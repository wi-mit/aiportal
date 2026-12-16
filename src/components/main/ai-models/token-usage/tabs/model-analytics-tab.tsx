"use client";

import ChartAxisUnitHint from "@/components/common/chart-axis-unit-hint";
import ChartHeaderAside from "@/components/common/chart-header-aside";
import SectionCard from "@/components/common/section-card";
import { useTheme } from "@/context/theme-context";
import { useFormatter, useTranslations } from "next-intl";
import dynamic from "next/dynamic";
import {
  OVERVIEW_CHART_HEIGHT,
  overviewTokenConsumptionChartOptions,
} from "../../overview/overview-chart-options";
import { useClientBillingCurrency } from "@/components/main/billing/hooks/use-client-billing-currency";
import { formatUsdDemoAmount } from "@/components/main/billing/lib/money";
import AiListEmptyState from "../../shared/ai-list-empty-state";
import type { buildTokenUsageSnapshot } from "../token-usage-data";

const ReactApexChart = dynamic(() => import("react-apexcharts"), { ssr: false });

type Snapshot = ReturnType<typeof buildTokenUsageSnapshot>;

interface ModelAnalyticsTabProps {
  snapshot: Snapshot;
}

export default function ModelAnalyticsTab({ snapshot }: ModelAnalyticsTabProps) {
  const t = useTranslations("aiModels.tokenUsage");
  const format = useFormatter();
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const currency = useClientBillingCurrency();
  const { modelRows, series, kpis } = snapshot;
  const totalCost = modelRows.reduce((s, r) => s + r.cost, 0);

  return (
    <div className="space-y-6">
      {modelRows.length === 0 ? (
        <AiListEmptyState message={t("empty.noModelData")} />
      ) : (
        <>
          <SectionCard
            title={t("charts.usageTrend.title")}
            compact
            headerAside={
              <ChartHeaderAside>
                <ChartAxisUnitHint unit="count" />
              </ChartHeaderAside>
            }
          >
            <p className="mb-3 text-muted-foreground-sm">{t("charts.usageTrend.subtitle")}</p>
            <div className="ai-overview-token-chart">
              <ReactApexChart
                type="line"
                height={OVERVIEW_CHART_HEIGHT}
                options={overviewTokenConsumptionChartOptions(
                  isDark,
                  series.categories,
                  series.tokens,
                  t("metrics.tokensSeries"),
                )}
                series={[{ name: t("metrics.tokensSeries"), data: series.tokens }]}
              />
            </div>
          </SectionCard>

          <SectionCard
            title={t("models.listTitle")}
            compact
            headerAside={
              <div className="text-end">
                <p className="kpi-value-duco text-lg text-brand-emphasis">
                  {formatUsdDemoAmount(
                    totalCost > 0 ? totalCost : kpis.totalSpend,
                    currency,
                  )}
                </p>
                <p className="text-muted-foreground-xs">{t("models.totalCost")}</p>
              </div>
            }
          >
            <p className="mb-4 text-muted-foreground-sm">
              {t("models.count", { count: modelRows.length })}
            </p>
            <ul className="divide-y divide-gray-200 dark:divide-gray-800">
              {modelRows.map((row) => (
                <li
                  key={row.modelId}
                  className="grid gap-1 py-3 sm:grid-cols-[minmax(0,1fr)_auto_auto_auto] sm:items-center sm:gap-4"
                >
                  <span className="truncate text-sm font-medium text-gray-800 dark:text-white/90">
                    {row.name}
                  </span>
                  <span className="text-xs text-muted-foreground-sm sm:text-end">
                    {format.number(row.requests)} {t("models.requests")}
                  </span>
                  <span className="text-xs tabular-nums text-muted-foreground-sm sm:text-end">
                    {format.number(row.tokens)} {t("models.tokens")}
                  </span>
                  <span className="text-sm font-semibold tabular-nums text-brand-emphasis sm:text-end">
                    {formatUsdDemoAmount(row.cost, currency)}
                  </span>
                </li>
              ))}
            </ul>
          </SectionCard>
        </>
      )}
    </div>
  );
}