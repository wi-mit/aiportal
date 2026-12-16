"use client";

import ChartAxisUnitHint from "@/components/common/chart-axis-unit-hint";
import ChartHeaderAside from "@/components/common/chart-header-aside";
import DashboardPageHero from "@/components/common/dashboard-page-hero";
import SectionCard from "@/components/common/section-card";
import { appOutlineButtonClass } from "@/components/common/app-button-classes";
import { Button } from "@/components/ui/button";
import { useTheme } from "@/context/theme-context";
import { BoltIcon } from "@/icons";
import dynamic from "next/dynamic";
import { useFormatter, useTranslations } from "next-intl";
import { useMemo, useState } from "react";
import { useAiDeploymentsStore } from "../deployments/hooks/use-ai-deployments-store";
import {
  DASHBOARD_WIDGET_REGISTRY,
  type DashboardWidgetId,
} from "../lib/dashboard-widgets";
import AiListEmptyState from "../shared/ai-list-empty-state";
import AiMetricCard from "../shared/ai-metric-card";
import AiPageLoading from "../shared/ai-page-loading";
import CostAnalyticsStackedChart from "./cost-analytics-stacked-chart";
import ComputeUtilizationBarChart from "./compute-utilization-bar-chart";
import { useClientBillingCurrency } from "@/components/main/billing/hooks/use-client-billing-currency";
import { formatBillingMoney, usdToMinor } from "@/components/main/billing/lib/money";
import CustomizeDashboardMenu from "./customize-dashboard-menu";
import BudgetUtilizationWidget from "./budget-utilization-widget";
import DeploymentHealthWidget from "./deployment-health-widget";
import ModelUsageWidget from "./model-usage-widget";
import RecentActivityWidget from "./recent-activity-widget";
import TopModelsWidget from "./top-models-widget";
import {
  OVERVIEW_CHART_HEIGHT,
  overviewApiRequestsChartOptions,
  overviewEndpointPerformanceChartOptions,
  overviewTokenConsumptionChartOptions,
} from "./overview-chart-options";
import OverviewRangeToolbar from "./overview-range-toolbar";
import {
  buildModelUsageBreakdown,
  buildOverviewSeries,
  filterActivityForRange,
  type OverviewRange,
} from "./overview-data";
import { chartSeriesSum } from "@/utils/chart-metrics";

const ReactApexChart = dynamic(() => import("react-apexcharts"), { ssr: false });

export default function AiOverviewDashboard() {
  const t = useTranslations("aiModels.overview");
  const format = useFormatter();
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const {
    deployments,
    budget,
    activityLog,
    hydrated,
    refreshFromStorage,
    dashboardWidgetVisibility,
  } = useAiDeploymentsStore();
  const displayCurrency = useClientBillingCurrency();
  const [range, setRange] = useState<OverviewRange>("7d");
  const [refreshKey, setRefreshKey] = useState(0);
  const [snapshotAt, setSnapshotAt] = useState(() => new Date());

  const series = useMemo(
    () => buildOverviewSeries(deployments, range),
    [deployments, range, refreshKey],
  );

  const visibleSet = useMemo(
    () =>
      new Set(
        DASHBOARD_WIDGET_REGISTRY.filter((w) => dashboardWidgetVisibility[w.id]).map(
          (w) => w.id,
        ),
      ),
    [dashboardWidgetVisibility],
  );

  const visibleWidgets = useMemo(
    () =>
      DASHBOARD_WIDGET_REGISTRY.filter(
        (w) => w.id !== "overview-stats" && visibleSet.has(w.id),
      ).sort((a, b) => a.order - b.order),
    [visibleSet],
  );

  if (!hydrated) {
    return <AiPageLoading />;
  }

  const totalRequests = chartSeriesSum(series.requests);
  const totalTokens = chartSeriesSum(series.tokens);

  function formatCompactCount(value: number) {
    return format.number(value, {
      notation: value >= 1000 ? "compact" : "standard",
      maximumFractionDigits: value >= 1000 ? 1 : 0,
    });
  }
  const running = deployments.filter((d) => d.status === "running").length;
  const modelBreakdown = buildModelUsageBreakdown(deployments, range);
  const recentActivity = filterActivityForRange(activityLog, range);
  const snapshotLabel = format.dateTime(snapshotAt, {
    dateStyle: "medium",
    timeStyle: "short",
  });

  function handleRefresh() {
    refreshFromStorage();
    setSnapshotAt(new Date());
    setRefreshKey((k) => k + 1);
  }

  function renderWidget(id: DashboardWidgetId) {
    switch (id) {
      case "overview-stats":
        return null;
      case "api-requests":
        return (
          <SectionCard
            key={id}
            title={t("widgets.apiRequests")}
            compact
            headerAside={
              <ChartHeaderAside>
                <ChartAxisUnitHint unit="count" />
              </ChartHeaderAside>
            }
          >
            <div className="ai-overview-api-chart">
              <ReactApexChart
                type="area"
                height={OVERVIEW_CHART_HEIGHT}
                options={overviewApiRequestsChartOptions(
                  isDark,
                  series.categories,
                  series.requests,
                  range,
                )}
                series={[{ name: t("kpis.requests"), data: series.requests }]}
              />
            </div>
          </SectionCard>
        );
      case "token-consumption":
        return (
          <SectionCard
            key={id}
            title={t("widgets.tokenConsumption")}
            compact
            headerAside={
              <ChartHeaderAside>
                <ChartAxisUnitHint unit="count" />
              </ChartHeaderAside>
            }
          >
            <div className="ai-overview-token-chart">
              <ReactApexChart
                type="line"
                height={OVERVIEW_CHART_HEIGHT}
                options={overviewTokenConsumptionChartOptions(
                  isDark,
                  series.categories,
                  series.tokens,
                  t("kpis.tokens"),
                  range,
                )}
                series={[{ name: t("kpis.tokens"), data: series.tokens }]}
              />
            </div>
          </SectionCard>
        );
      case "cost-analytics":
        return (
          <SectionCard
            key={id}
            title={t("widgets.costAnalytics")}
            compact
            headerAside={
              <ChartHeaderAside>
                <ChartAxisUnitHint currency={displayCurrency} />
              </ChartHeaderAside>
            }
          >
            <CostAnalyticsStackedChart
              isDark={isDark}
              currency={displayCurrency}
              categories={series.categories}
              base={series.costStackBase}
              mid={series.costStackMid}
              top={series.costStackTop}
            />
          </SectionCard>
        );
      case "model-usage":
        return <ModelUsageWidget key={id} rows={modelBreakdown} />;
      case "deployment-health":
        return (
          <DeploymentHealthWidget key={id} deployments={deployments} />
        );
      case "recent-activity":
        return <RecentActivityWidget key={id} events={recentActivity} />;
      case "budget-utilization":
        return (
          <BudgetUtilizationWidget
            key={id}
            spendUsd={budget.currentSpendUsd}
            limitUsd={budget.monthlyBudgetUsd}
          />
        );
      case "top-models":
        return <TopModelsWidget key={id} rows={modelBreakdown} />;
      case "endpoint-performance": {
        const rangeStart = series.categories[0];
        const rangeEnd = series.categories[series.categories.length - 1];
        return (
          <SectionCard
            key={id}
            title={t("widgets.endpointPerformance")}
            compact
            headerAside={
              <ChartHeaderAside>
                {rangeStart && rangeEnd ? (
                  <span className="text-muted-foreground-xs">
                    {t("endpointRangeLabel", { start: rangeStart, end: rangeEnd })}
                  </span>
                ) : null}
                <ChartAxisUnitHint unit="milliseconds" />
              </ChartHeaderAside>
            }
          >
            <div className="ai-overview-endpoint-chart">
              <ReactApexChart
                type="line"
                height={OVERVIEW_CHART_HEIGHT}
                options={overviewEndpointPerformanceChartOptions(
                  isDark,
                  series.categories,
                  series.latencyP95,
                  t("latencyP95"),
                  range,
                )}
                series={[
                  { name: t("latencyP95"), data: series.latencyP95 },
                ]}
              />
            </div>
          </SectionCard>
        );
      }
      case "compute-utilization": {
        const rangeStart = series.categories[0];
        const rangeEnd = series.categories[series.categories.length - 1];
        return (
          <SectionCard
            key={id}
            title={t("widgets.computeUtilization")}
            compact
            headerAside={
              <ChartHeaderAside>
                {rangeStart && rangeEnd ? (
                  <span className="text-muted-foreground-xs">
                    {t("endpointRangeLabel", { start: rangeStart, end: rangeEnd })}
                  </span>
                ) : null}
                <ChartAxisUnitHint unit="percent" />
              </ChartHeaderAside>
            }
          >
            <ComputeUtilizationBarChart
              isDark={isDark}
              categories={series.categories}
              values={series.gpuUtil}
            />
          </SectionCard>
        );
      }
      default:
        return null;
    }
  }

  const showKpis = dashboardWidgetVisibility["overview-stats"];
  const anyWidgetVisible = visibleWidgets.length > 0 || showKpis;

  return (
    <div className="pb-2">
      <DashboardPageHero
        breadcrumbLabel={t("breadcrumbLabel")}
        crumbs={[
          { label: t("crumbs.home"), href: "/" },
          { label: t("crumbs.catalog"), href: "/ai-models" },
          { label: t("crumbs.dashboard") },
        ]}
        title={t("title")}
        subtitle={t("subtitle")}
        action={
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="outline"
              className={appOutlineButtonClass}
              onClick={handleRefresh}
            >
              <BoltIcon className="size-4" />
              {t("refresh")}
            </Button>
            <CustomizeDashboardMenu />
          </div>
        }
      />

      <OverviewRangeToolbar
        range={range}
        onRangeChange={setRange}
        snapshotLabel={snapshotLabel}
      />

      {showKpis ? (
        <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <AiMetricCard
            label={t("kpis.requests")}
            value={formatCompactCount(totalRequests)}
          />
          <AiMetricCard
            label={t("kpis.tokens")}
            value={formatCompactCount(totalTokens)}
          />
          <AiMetricCard
            label={t("kpis.spend", { currency: displayCurrency })}
            value={formatBillingMoney(
              usdToMinor(budget.currentSpendUsd),
              displayCurrency,
            )}
          />
          <AiMetricCard label={t("kpis.deployments")} value={String(running)} />
        </div>
      ) : null}

      {!anyWidgetVisible ? (
        <AiListEmptyState
          message={`${t("empty.allHiddenTitle")} ${t("empty.allHiddenBody")}`}
        />
      ) : (
        <div className="grid grid-cols-1 items-stretch gap-4 xl:grid-cols-2">
          {visibleWidgets.map((widget) => (
            <div key={widget.id} className="min-h-0 min-w-0">
              {renderWidget(widget.id)}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}