"use client";

import ChartAxisUnitHint from "@/components/common/chart-axis-unit-hint";
import ChartHeaderAside from "@/components/common/chart-header-aside";
import SectionCard from "@/components/common/section-card";
import { useTheme } from "@/context/theme-context";
import dynamic from "next/dynamic";
import { useTranslations } from "next-intl";
import {
  OVERVIEW_CHART_HEIGHT,
  overviewTokenConsumptionChartOptions,
} from "../../overview/overview-chart-options";
import AiListEmptyState from "../../shared/ai-list-empty-state";
import type { buildTokenUsageSnapshot } from "../token-usage-data";
import KpiMetricCard from "../kpi-metric-card";

const ReactApexChart = dynamic(() => import("react-apexcharts"), { ssr: false });

type Snapshot = ReturnType<typeof buildTokenUsageSnapshot>;

interface UsageMetricsTabProps {
  snapshot: Snapshot;
  rangeLabel: string;
}

export default function UsageMetricsTab({ snapshot, rangeLabel }: UsageMetricsTabProps) {
  const t = useTranslations("aiModels.tokenUsage");
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const { kpis, series } = snapshot;
  const showTokenChart = series.categories.length > 0;
  const imageSeries = series.categories.map((_, index) => {
    if (kpis.imagesGenerated <= 0) {
      return 0;
    }
    const bucket = Math.max(1, series.categories.length);
    const base = kpis.imagesGenerated / bucket;
    const wave = 0.75 + (index % 4) * 0.08;
    return Math.max(0, Math.round(base * wave));
  });

  return (
    <div className="space-y-6">
      <div className="grid gap-3 sm:grid-cols-2">
        <KpiMetricCard
          label={t("metrics.totalTokens")}
          value={kpis.totalTokens.toLocaleString()}
          subtitle={t("kpis.perDayTokens", {
            count: kpis.tokensPerDay.toLocaleString(),
            range: rangeLabel,
          })}
        />
        <KpiMetricCard
          label={t("metrics.imagesGenerated")}
          value={String(kpis.imagesGenerated)}
          subtitle={t("metrics.megapixels", { value: kpis.megapixels })}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <SectionCard
          title={t("charts.tokenCount.title")}
          compact
          headerAside={
            <ChartHeaderAside>
              <ChartAxisUnitHint unit="count" />
            </ChartHeaderAside>
          }
        >
          <p className="mb-3 text-muted-foreground-sm">{t("charts.tokenCount.subtitle")}</p>
          {showTokenChart ? (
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
          ) : (
            <AiListEmptyState message={t("empty.noTokenData")} />
          )}
        </SectionCard>
        <SectionCard
          title={t("charts.images.title")}
          compact
          headerAside={
            <ChartHeaderAside>
              <ChartAxisUnitHint unit="count" />
            </ChartHeaderAside>
          }
        >
          <p className="mb-3 text-muted-foreground-sm">{t("charts.images.subtitle")}</p>
          {showTokenChart ? (
            <div className="ai-overview-token-chart">
              <ReactApexChart
                type="area"
                height={OVERVIEW_CHART_HEIGHT}
                options={overviewTokenConsumptionChartOptions(
                  isDark,
                  series.categories,
                  imageSeries,
                  t("metrics.imagesSeries"),
                )}
                series={[
                  {
                    name: t("metrics.imagesSeries"),
                    data: imageSeries,
                  },
                ]}
              />
            </div>
          ) : (
            <AiListEmptyState message={t("empty.noImageData")} />
          )}
        </SectionCard>
      </div>
    </div>
  );
}