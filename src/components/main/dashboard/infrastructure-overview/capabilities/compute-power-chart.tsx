"use client";

import { useTheme } from "@/context/theme-context";
import { BRAND_MAGENTA, BRAND_PRIMARY } from "@/lib/brand-colors";
import { CHART_FONT_DUCO } from "@/lib/chart-typography";
import type { ApexOptions } from "apexcharts";
import { useTranslations } from "next-intl";
import dynamic from "next/dynamic";
import ChartAxisUnitHint from "@/components/common/chart-axis-unit-hint";
import { useMemo } from "react";
import {
  computePowerCategoriesByRange,
  getComputePowerSeries,
  type PoolId,
  type TimeRangeOption,
} from "../data";

const ReactApexChart = dynamic(() => import("react-apexcharts"), {
  ssr: false,
});

export default function ComputePowerChart({
  poolId = "all",
  timeRange = "24h",
}: {
  poolId?: PoolId;
  timeRange?: TimeRangeOption;
}) {
  const { theme } = useTheme();
  const t = useTranslations("infrastructureOverview.charts.computePower");

  const isDark = theme === "dark";

  const options: ApexOptions = useMemo(
    () => ({
      chart: {
        type: "line",
        fontFamily: CHART_FONT_DUCO,
        toolbar: { show: false },
        zoom: { enabled: false },
        parentHeightOffset: 0,
        width: "100%",
      },
      colors: [BRAND_PRIMARY, BRAND_MAGENTA],
      stroke: { curve: "smooth", width: 2 },
      dataLabels: { enabled: false },
      legend: {
        position: "top",
        horizontalAlign: "right",
        labels: {
          colors: isDark ? "#98A2B3" : "#667085",
        },
      },
      grid: {
        borderColor: isDark ? "#344054" : "#E4E7EC",
        strokeDashArray: 4,
      },
      xaxis: {
        categories: computePowerCategoriesByRange[timeRange],
        labels: {
          style: { colors: isDark ? "#98A2B3" : "#667085", fontSize: "12px" },
        },
        axisBorder: { show: false },
        axisTicks: { show: false },
      },
      yaxis: {
        max: 100,
        min: 0,
        tickAmount: 5,
        labels: {
          formatter: (value) => `${value}%`,
          style: { colors: isDark ? "#98A2B3" : "#667085", fontSize: "12px" },
        },
      },
      tooltip: {
        theme: isDark ? "dark" : "light",
        y: { formatter: (value) => `${value}%` },
      },
    }),
    [isDark, timeRange],
  );

  const series = useMemo(() => {
    const poolSeries = getComputePowerSeries(poolId, timeRange);
    return [
      { name: t("series.gpu"), data: poolSeries.gpu },
      { name: t("series.cpu"), data: poolSeries.cpu },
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
          type="line"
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
