"use client";

import { useTheme } from "@/context/theme-context";
import {
  CHART_AXIS_DARK,
  CHART_AXIS_MUTED_LIGHT,
  CHART_GRID_CANVAS_DARK,
  CHART_GRID_CANVAS_LIGHT,
  GPU_HEALTH_STACK,
} from "@/lib/brand-colors";
import { CHART_FONT_DUCO } from "@/lib/chart-typography";
import type { ApexOptions } from "apexcharts";
import { useTranslations } from "next-intl";
import dynamic from "next/dynamic";
import ChartAxisUnitHint from "@/components/common/chart-axis-unit-hint";
import { useMemo } from "react";
import {
  getGpuHealthSeries,
  gpuNodeCategoriesByPool,
  type PoolId,
  type TimeRangeOption,
} from "../data";

const ReactApexChart = dynamic(() => import("react-apexcharts"), {
  ssr: false,
});

export default function GpuHealthChart({
  poolId = "all",
  timeRange = "24h",
}: {
  poolId?: PoolId;
  timeRange?: TimeRangeOption;
}) {
  const { theme } = useTheme();
  const t = useTranslations("infrastructureOverview.charts.gpuHealth");

  const isDark = theme === "dark";

  const options: ApexOptions = useMemo(
    () => ({
      chart: {
        type: "bar",
        stacked: true,
        stackType: "100%",
        fontFamily: CHART_FONT_DUCO,
        toolbar: { show: false },
        parentHeightOffset: 0,
        width: "100%",
      },
      colors: [...GPU_HEALTH_STACK],
      plotOptions: {
        bar: {
          columnWidth: "55%",
          borderRadius: 4,
        },
      },
      dataLabels: { enabled: false },
      legend: {
        position: "top",
        horizontalAlign: "right",
        labels: {
          colors: isDark ? CHART_AXIS_DARK : CHART_AXIS_MUTED_LIGHT,
        },
      },
      grid: {
        borderColor: isDark ? CHART_GRID_CANVAS_DARK : CHART_GRID_CANVAS_LIGHT,
        strokeDashArray: 4,
      },
      xaxis: {
        categories: gpuNodeCategoriesByPool[poolId],
        labels: {
          style: {
            colors: isDark ? CHART_AXIS_DARK : CHART_AXIS_MUTED_LIGHT,
            fontSize: "12px",
          },
        },
        axisBorder: { show: false },
        axisTicks: { show: false },
      },
      yaxis: {
        max: 100,
        labels: {
          formatter: (value) => `${value}%`,
          style: {
            colors: isDark ? CHART_AXIS_DARK : CHART_AXIS_MUTED_LIGHT,
            fontSize: "12px",
          },
        },
      },
      tooltip: {
        theme: isDark ? "dark" : "light",
      },
    }),
    [isDark, poolId],
  );

  const series = useMemo(() => {
    const poolSeries = getGpuHealthSeries(poolId, timeRange);
    return [
      { name: t("series.allocated"), data: poolSeries.allocatedVram },
      { name: t("series.free"), data: poolSeries.freeVram },
      { name: t("series.temp"), data: poolSeries.coreTemp },
    ];
  }, [poolId, t, timeRange]);

  return (
    <div className="rounded-md border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/3">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <h3 className="text-base font-medium text-gray-800 dark:text-white/90">
          {t("title")}
        </h3>
        <ChartAxisUnitHint unit="percent" />
      </div>
      <p className="mt-1 text-muted-foreground-sm">
        {t("description")}
      </p>
      <div className="mt-4 min-w-0 w-full overflow-hidden">
        <ReactApexChart
          type="bar"
          height={280}
          width="100%"
          options={options}
          series={series}
        />
      </div>
      <p className="mt-2 text-muted-foreground-xs">
        {t("footnote")}
      </p>
    </div>
  );
}
