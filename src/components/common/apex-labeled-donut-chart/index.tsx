"use client";

import { useTheme } from "@/context/theme-context";
import {
  BRAND_CYAN,
  BRAND_MAGENTA,
  BRAND_PRIMARY,
  BRAND_PURPLE,
} from "@/lib/brand-colors";
import { buildApexLabeledDonutOptions } from "@/lib/apex-labeled-donut-options";
import { cn } from "@/utils";
import dynamic from "next/dynamic";
import { useMemo } from "react";
import type { ApexLabeledDonutChartProps } from "./types";

const ReactApexChart = dynamic(() => import("react-apexcharts"), {
  ssr: false,
});

const DEFAULT_COLORS = [BRAND_PRIMARY, BRAND_CYAN, BRAND_PURPLE, BRAND_MAGENTA];

const DEFAULT_WIDTH = 480;

export type {
  ApexLabeledDonutChartProps,
  ApexLabeledDonutSlice,
} from "./types";

export default function ApexLabeledDonutChart({
  slices,
  width = DEFAULT_WIDTH,
  className,
  ariaLabel,
  emptyMessage,
  formatValue,
  formatExternalLabel,
  zeroValuePlaceholder = false,
}: ApexLabeledDonutChartProps) {
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const rawSum = useMemo(
    () => slices.reduce((acc, s) => acc + s.value, 0),
    [slices],
  );

  const useZeroPlaceholder =
    zeroValuePlaceholder && slices.length > 0 && rawSum <= 0;

  const chartSlices = useMemo(
    () =>
      useZeroPlaceholder
        ? slices.map((s) => ({ ...s, value: 1 }))
        : slices.filter((s) => s.value > 0),
    [slices, useZeroPlaceholder],
  );

  const sum = useMemo(
    () => chartSlices.reduce((acc, s) => acc + s.value, 0),
    [chartSlices],
  );

  const series = useMemo(() => chartSlices.map((s) => s.value), [chartSlices]);
  const labels = useMemo(() => chartSlices.map((s) => s.label), [chartSlices]);
  const colors = useMemo(
    () =>
      chartSlices.map(
        (s, i) => s.color ?? DEFAULT_COLORS[i % DEFAULT_COLORS.length],
      ),
    [chartSlices],
  );

  const resolvedFormatValue = useMemo(
    () =>
      useZeroPlaceholder ? () => "0" : formatValue,
    [formatValue, useZeroPlaceholder],
  );

  const resolvedExternalLabel = useMemo(
    () =>
      useZeroPlaceholder
        ? (name: string, opts: { percent: number }) =>
            `${name}: ${opts.percent.toFixed(1)}%`
        : formatExternalLabel,
    [formatExternalLabel, useZeroPlaceholder],
  );

  const options = useMemo(
    () =>
      buildApexLabeledDonutOptions({
        isDark,
        labels,
        colors,
        chartWidth: width,
        formatValue: resolvedFormatValue,
        formatExternalLabel: resolvedExternalLabel,
        zeroValuePlaceholder: useZeroPlaceholder,
      }),
    [colors, isDark, labels, resolvedExternalLabel, resolvedFormatValue, useZeroPlaceholder, width],
  );

  if (chartSlices.length === 0 || sum <= 0) {
    if (emptyMessage != null) {
      return (
        <div
          className={cn(
            "flex min-h-56 items-center justify-center text-muted-foreground-sm",
            className,
          )}
        >
          {emptyMessage}
        </div>
      );
    }
    return null;
  }

  return (
    <div
      className={cn(
        "apex-labeled-donut-chart mx-auto flex w-full max-w-lg items-center justify-center overflow-visible",
        className,
      )}
      role="img"
      aria-label={ariaLabel}
    >
      <ReactApexChart
        type="donut"
        width={width}
        options={options}
        series={series}
      />
    </div>
  );
}
