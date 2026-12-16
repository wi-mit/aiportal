"use client";

import ChartAxisUnitHint from "@/components/common/chart-axis-unit-hint";
import ChartHeaderAside from "@/components/common/chart-header-aside";
import SectionCard from "@/components/common/section-card";
import { useTheme } from "@/context/theme-context";
import { useTranslations } from "next-intl";
import CostAnalyticsStackedChart from "../../overview/cost-analytics-stacked-chart";
import TopModelsWidget from "../../overview/top-models-widget";
import { useClientBillingCurrency } from "@/components/main/billing/hooks/use-client-billing-currency";
import { formatUsdDemoAmount } from "@/components/main/billing/lib/money";
import type { buildTokenUsageSnapshot } from "../token-usage-data";
import KpiMetricCard from "../kpi-metric-card";
import TokenUsageDistributionChart from "../token-usage-distribution-chart";

type Snapshot = ReturnType<typeof buildTokenUsageSnapshot>;

interface OverviewTabProps {
  snapshot: Snapshot;
  rangeLabel: string;
}

export default function OverviewTab({ snapshot, rangeLabel }: OverviewTabProps) {
  const t = useTranslations("aiModels.tokenUsage");
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const currency = useClientBillingCurrency();
  const { kpis, series, breakdown, distribution } = snapshot;

  return (
    <div className="space-y-6">
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <KpiMetricCard
          label={t("kpis.totalSpend")}
          value={formatUsdDemoAmount(kpis.totalSpend, currency)}
          subtitle={t("kpis.perDaySpend", {
            amount: formatUsdDemoAmount(kpis.spendPerDay, currency),
            range: rangeLabel,
          })}
          tooltip={t("kpis.totalSpendHint")}
        />
        <KpiMetricCard
          label={t("kpis.totalTokens")}
          value={kpis.totalTokens.toLocaleString()}
          subtitle={t("kpis.perDayTokens", {
            count: kpis.tokensPerDay.toLocaleString(),
            range: rangeLabel,
          })}
          tooltip={t("kpis.totalTokensHint")}
        />
        <KpiMetricCard
          label={t("kpis.models")}
          value={String(kpis.modelCount)}
          subtitle={
            kpis.topSpender
              ? t("kpis.topSpender", { name: kpis.topSpender })
              : t("kpis.noTopSpender")
          }
          tooltip={t("kpis.modelsHint")}
        />
        <KpiMetricCard
          label={t("kpis.efficiency")}
          value={kpis.tokensPerDollar > 0 ? `${kpis.tokensPerDollar.toFixed(2)}x` : "0.00x"}
          subtitle={t("kpis.tokensPerSpendUnit", {
            value: kpis.tokensPerDollar > 0 ? Math.round(kpis.tokensPerDollar).toLocaleString() : "0",
            unit: currency,
          })}
          tooltip={t("kpis.efficiencyHint")}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <SectionCard
          title={t("charts.distribution.title")}
          compact
          headerAside={
            <ChartHeaderAside>
              <ChartAxisUnitHint unit="percent" />
            </ChartHeaderAside>
          }
        >
          <p className="mb-3 text-muted-foreground-sm">{t("charts.distribution.subtitle")}</p>
          <TokenUsageDistributionChart
            input={distribution.input}
            output={distribution.output}
            cache={distribution.cache}
            image={distribution.image}
          />
        </SectionCard>
        <SectionCard
          title={t("charts.cost.title")}
          compact
          headerAside={
            <ChartHeaderAside>
              <ChartAxisUnitHint currency={currency} />
            </ChartHeaderAside>
          }
        >
          <p className="mb-3 text-muted-foreground-sm">{t("charts.cost.subtitle")}</p>
          <CostAnalyticsStackedChart
            isDark={isDark}
            currency={currency}
            categories={series.categories}
            base={series.costStackBase}
            mid={series.costStackMid}
            top={series.costStackTop}
          />
        </SectionCard>
      </div>

      <TopModelsWidget rows={breakdown} />
    </div>
  );
}