import type { ApexOptions } from "apexcharts";
import type { OverviewRange } from "./overview-data";
import { CHART_FONT_DUCO } from "@/lib/chart-typography";
import { formatChartAxisK, formatChartPointLabel } from "@/utils/chart-metrics";
import {
  BRAND_PRIMARY,
  BRAND_PRIMARY_LIGHT,
  BRAND_PRIMARY_MUTED,
  CHART_AXIS_DARK,
  CHART_AXIS_MUTED_LIGHT,
  CHART_CROSSHAIR_DARK,
  CHART_CROSSHAIR_LIGHT,
  CHART_GRID_CANVAS_DARK,
  CHART_GRID_CANVAS_LIGHT,
} from "@/lib/brand-colors";

const BRAND = BRAND_PRIMARY;
const BRAND_LIGHT = BRAND_PRIMARY_LIGHT;
const MUTED_AXIS = CHART_AXIS_MUTED_LIGHT;
const MUTED_AXIS_DARK = CHART_AXIS_DARK;
const GRID = CHART_GRID_CANVAS_LIGHT;
const GRID_DARK = CHART_GRID_CANVAS_DARK;

function axisColors(isDark: boolean) {
  return isDark ? MUTED_AXIS_DARK : MUTED_AXIS;
}

function gridColor(isDark: boolean) {
  return isDark ? GRID_DARK : GRID;
}

const baseChart = (isDark: boolean) => ({
  fontFamily: CHART_FONT_DUCO,
  toolbar: { show: false },
  zoom: { enabled: false },
});

export const OVERVIEW_CHART_HEIGHT = 268;

export { formatChartAxisK, formatChartPointLabel };

function tokenYAxisBounds(data: number[]) {
  if (!data.length) {
    return { min: 0, max: 10_000 };
  }
  const lo = Math.min(...data);
  const hi = Math.max(...data);
  const step = 500;
  const min = Math.max(0, Math.floor(lo / step) * step - step * 2);
  const max = Math.ceil(hi / step) * step + step;
  return { min, max };
}

/** Long ranges use fewer points; still disable pill labels when many categories remain. */
function isDenseOverviewChart(categories: string[], range?: OverviewRange) {
  if (range === "90d" || range === "30d") {
    return true;
  }
  return categories.length > 20;
}

function denseXAxisLabelOptions(isDark: boolean, dense: boolean) {
  return {
    style: {
      colors: axisColors(isDark),
      fontFamily: CHART_FONT_DUCO,
      fontSize: dense ? "11px" : "12px",
    },
    hideOverlappingLabels: true,
    trim: true,
    rotate: dense ? -35 : 0,
    rotateAlways: dense,
    maxHeight: dense ? 64 : undefined,
    offsetY: dense ? 2 : 0,
  };
}

function yAxisBounds(data: number[]) {
  if (!data.length) {
    return { min: 0, max: 100 };
  }
  const lo = Math.min(...data);
  const hi = Math.max(...data);
  const step = hi - lo > 500 ? 100 : 20;
  const min = Math.max(0, Math.floor(lo / step) * step - step);
  const max = Math.ceil(hi / step) * step + step;
  return { min, max };
}

/** Figma “API requests” area chart (navy pills, ring markers, soft fill). */
export function overviewApiRequestsChartOptions(
  isDark: boolean,
  categories: string[],
  data: number[],
  range?: OverviewRange,
): ApexOptions {
  const { min, max } = yAxisBounds(data);
  const dense = isDenseOverviewChart(categories, range);
  const valueLabel = "Requests";

  return {
    colors: [BRAND],
    chart: {
      ...baseChart(isDark),
      type: "area",
      height: OVERVIEW_CHART_HEIGHT,
      dropShadow: { enabled: false },
    },
    dataLabels: {
      enabled: !dense,
      formatter: (
        val: number,
        opts?: {
          w?: { globals?: { series?: number[][] } };
          seriesIndex?: number;
          dataPointIndex?: number;
        },
      ) => {
        let numeric = val;
        if (!Number.isFinite(numeric) && opts?.w?.globals?.series && opts.seriesIndex != null) {
          numeric = opts.w.globals.series[opts.seriesIndex]?.[opts.dataPointIndex ?? 0] ?? 0;
        }
        return formatChartPointLabel(Number(numeric));
      },
      offsetY: -10,
      style: {
        fontSize: "12px",
        fontFamily: CHART_FONT_DUCO,
        fontWeight: 600,
        colors: ["#ffffff"],
      },
      background: {
        enabled: true,
        foreColor: "#ffffff",
        borderRadius: 8,
        borderWidth: 0,
        padding: 5,
        opacity: 1,
      },
    },
    stroke: { curve: "smooth", width: 2.5, colors: [BRAND] },
    fill: {
      type: "gradient",
      gradient: {
        type: "vertical",
        shadeIntensity: 0.4,
        opacityFrom: isDark ? 0.35 : 0.5,
        opacityTo: 0.02,
        stops: [0, 85, 100],
        colorStops: isDark
          ? [
              { offset: 0, color: BRAND_LIGHT, opacity: 0.35 },
              { offset: 100, color: BRAND, opacity: 0.02 },
            ]
          : [
              { offset: 0, color: BRAND_PRIMARY_MUTED, opacity: 0.55 },
              { offset: 100, color: BRAND, opacity: 0.02 },
            ],
      },
    },
    grid: {
      borderColor: gridColor(isDark),
      strokeDashArray: isDark ? 0 : 4,
      padding: {
        left: 4,
        right: 12,
        top: 8,
        bottom: dense ? 8 : 0,
      },
      xaxis: { lines: { show: false } },
      yaxis: { lines: { show: true } },
    },
    xaxis: {
      categories,
      axisBorder: { show: false },
      axisTicks: { show: false },
      labels: denseXAxisLabelOptions(isDark, dense),
    },
    yaxis: {
      min,
      max,
      tickAmount: 4,
      labels: {
        style: {
          colors: axisColors(isDark),
          fontFamily: CHART_FONT_DUCO,
          fontSize: "12px",
        },
        formatter: (val: number) => formatChartAxisK(val),
      },
    },
    legend: { show: false },
    markers: {
      size: dense ? 0 : 5,
      strokeWidth: 3,
      strokeColors: BRAND,
      colors: ["#ffffff"],
      hover: { size: dense ? 5 : 6 },
    },
    tooltip: dense
      ? {
          enabled: true,
          shared: false,
          intersect: false,
          custom: function (opts) {
            const { series, seriesIndex, dataPointIndex, w } = opts;
            const category =
              w.globals.categoryLabels[dataPointIndex] ??
              categories[dataPointIndex] ??
              "";
            const raw = series[seriesIndex]?.[dataPointIndex] ?? 0;
            return `
          <div class="min-w-36 rounded-md border border-gray-200 bg-white px-3.5 py-2.5 shadow-theme-md dark:border-gray-800 dark:bg-gray-900">
            <p class="mb-1.5 text-sm font-semibold text-gray-800 dark:text-white/90">${category}</p>
            <div class="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
              <span class="size-2 shrink-0 rounded-full" style="background-color:${BRAND}"></span>
              <span>${valueLabel}: <span class="font-medium text-gray-900 dark:text-white">${formatChartPointLabel(Number(raw))}</span></span>
            </div>
          </div>
        `;
          },
        }
      : { enabled: false },
  };
}

export function overviewAreaOptions(
  isDark: boolean,
  categories: string[],
): ApexOptions {
  return overviewApiRequestsChartOptions(isDark, categories, []);
}

/** Figma “Token consumption” line chart (hover tooltip, dashed crosshair). */
export function overviewTokenConsumptionChartOptions(
  isDark: boolean,
  categories: string[],
  data: number[],
  valueLabel: string,
  range?: OverviewRange,
): ApexOptions {
  const { min, max } = tokenYAxisBounds(data);
  const crosshairStroke = isDark ? CHART_CROSSHAIR_DARK : CHART_CROSSHAIR_LIGHT;
  const dense = isDenseOverviewChart(categories, range);

  return {
    colors: [BRAND],
    chart: {
      ...baseChart(isDark),
      type: "line",
      height: OVERVIEW_CHART_HEIGHT,
      animations: { enabled: true, speed: 400 },
    },
    dataLabels: { enabled: false },
    stroke: { curve: "smooth", width: 3, colors: [BRAND] },
    grid: {
      borderColor: gridColor(isDark),
      strokeDashArray: isDark ? 0 : 4,
      padding: { left: 4, right: 16, top: 8, bottom: dense ? 8 : 0 },
      xaxis: { lines: { show: false } },
      yaxis: { lines: { show: true } },
    },
    markers: {
      size: 0,
      strokeWidth: 2,
      strokeColors: "#ffffff",
      colors: [BRAND],
      hover: { size: 6, sizeOffset: 0 },
    },
    states: {
      hover: { filter: { type: "none" } },
      active: {
        allowMultipleDataPointsSelection: false,
        filter: { type: "none" },
      },
    },
    xaxis: {
      categories,
      axisBorder: { show: false },
      axisTicks: { show: false },
      crosshairs: {
        show: true,
        width: 1,
        position: "front",
        opacity: 1,
        stroke: {
          color: crosshairStroke,
          width: 1,
          dashArray: 4,
        },
      },
      tooltip: { enabled: false },
      labels: denseXAxisLabelOptions(isDark, dense),
    },
    yaxis: {
      min,
      max,
      tickAmount: 5,
      labels: {
        style: {
          colors: axisColors(isDark),
          fontFamily: CHART_FONT_DUCO,
          fontSize: "12px",
        },
        formatter: (val: number) => formatChartAxisK(val),
      },
    },
    legend: { show: false },
    tooltip: {
      enabled: true,
      shared: false,
      intersect: false,
      followCursor: false,
      custom: function (opts) {
        const { series, seriesIndex, dataPointIndex, w } = opts;
        const category =
          w.globals.categoryLabels[dataPointIndex] ??
          (w.config.xaxis as { categories?: string[] } | undefined)?.categories?.[
            dataPointIndex
          ] ??
          categories[dataPointIndex] ??
          "";
        const raw = series[seriesIndex]?.[dataPointIndex] ?? 0;
        const valueText = formatChartAxisK(Number(raw));
        return `
          <div class="min-w-36 rounded-md border border-gray-200 bg-white px-3.5 py-2.5 shadow-theme-md dark:border-gray-800 dark:bg-gray-900">
            <p class="mb-1.5 text-sm font-semibold text-gray-800 dark:text-white/90">${category}</p>
            <div class="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
              <span class="size-2 shrink-0 rounded-full" style="background-color:${BRAND}"></span>
              <span>${valueLabel}: <span class="font-medium text-gray-900 dark:text-white">${valueText}</span></span>
            </div>
          </div>
        `;
      },
    },
  };
}

function endpointLatencyBounds(data: number[]) {
  if (!data.length) {
    return { min: 40, max: 70 };
  }
  const lo = Math.min(...data);
  const hi = Math.max(...data);
  const min = Math.max(0, Math.floor(lo / 10) * 10);
  const max = Math.ceil(hi / 10) * 10;
  return { min, max: Math.max(min + 20, max) };
}

/** Figma “Endpoint performance” — P95 latency (ms), smooth line + point markers. */
export function overviewEndpointPerformanceChartOptions(
  isDark: boolean,
  categories: string[],
  data: number[],
  valueLabel: string,
  range?: OverviewRange,
): ApexOptions {
  const { min, max } = endpointLatencyBounds(data);
  const crosshairStroke = isDark ? CHART_CROSSHAIR_DARK : CHART_CROSSHAIR_LIGHT;
  const dense = isDenseOverviewChart(categories, range);

  return {
    colors: [BRAND],
    chart: {
      ...baseChart(isDark),
      type: "line",
      height: OVERVIEW_CHART_HEIGHT,
      animations: { enabled: true, speed: 400 },
    },
    dataLabels: { enabled: false },
    stroke: { curve: "smooth", width: 3, colors: [BRAND] },
    grid: {
      borderColor: gridColor(isDark),
      strokeDashArray: isDark ? 0 : 4,
      padding: { left: 4, right: 16, top: 8, bottom: dense ? 8 : 0 },
      xaxis: { lines: { show: false } },
      yaxis: { lines: { show: true } },
    },
    markers: {
      size: dense ? 0 : 4,
      strokeWidth: 2,
      strokeColors: "#ffffff",
      colors: [BRAND],
      hover: { size: 6, sizeOffset: 0 },
    },
    states: {
      hover: { filter: { type: "none" } },
      active: {
        allowMultipleDataPointsSelection: false,
        filter: { type: "none" },
      },
    },
    xaxis: {
      categories,
      axisBorder: { show: false },
      axisTicks: { show: false },
      crosshairs: {
        show: true,
        width: 1,
        position: "front",
        opacity: 1,
        stroke: {
          color: crosshairStroke,
          width: 1,
          dashArray: 4,
        },
      },
      tooltip: { enabled: false },
      labels: denseXAxisLabelOptions(isDark, dense),
    },
    yaxis: {
      min,
      max,
      tickAmount: Math.max(3, (max - min) / 10),
      labels: {
        style: {
          colors: axisColors(isDark),
          fontFamily: CHART_FONT_DUCO,
          fontSize: "12px",
        },
        formatter: (val: number) => String(Math.round(val)),
      },
    },
    legend: { show: false },
    tooltip: {
      enabled: true,
      shared: false,
      intersect: false,
      followCursor: false,
      custom: function (opts) {
        const { series, seriesIndex, dataPointIndex, w } = opts;
        const category =
          w.globals.categoryLabels[dataPointIndex] ??
          (w.config.xaxis as { categories?: string[] } | undefined)?.categories?.[
            dataPointIndex
          ] ??
          categories[dataPointIndex] ??
          "";
        const raw = series[seriesIndex]?.[dataPointIndex] ?? 0;
        return `
          <div class="min-w-36 rounded-md border border-gray-200 bg-white px-3.5 py-2.5 shadow-theme-md dark:border-gray-800 dark:bg-gray-900">
            <p class="mb-1.5 text-sm font-semibold text-gray-800 dark:text-white/90">${category}</p>
            <div class="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
              <span class="size-2 shrink-0 rounded-full" style="background-color:${BRAND}"></span>
              <span>${valueLabel}: <span class="font-medium text-gray-900 dark:text-white">${Math.round(Number(raw))} ms</span></span>
            </div>
          </div>
        `;
      },
    },
  };
}

export function overviewBarOptions(
  isDark: boolean,
  categories: string[],
  options?: { dataLabels?: boolean; stacked?: boolean },
): ApexOptions {
  return {
    colors: options?.stacked ? [BRAND_LIGHT, BRAND] : [BRAND_LIGHT],
    chart: {
      ...baseChart(isDark),
      type: "bar",
      height: OVERVIEW_CHART_HEIGHT,
      stacked: Boolean(options?.stacked),
    },
    plotOptions: {
      bar: {
        borderRadius: 6,
        borderRadiusApplication: "around",
        columnWidth: options?.stacked ? "62%" : "48%",
        dataLabels: { position: "top" },
      },
    },
    dataLabels: {
      enabled: options?.dataLabels ?? true,
      formatter: (val: number) =>
        val < 10 ? val.toFixed(2) : val >= 1000 ? String(Math.round(val)) : String(Math.round(val)),
      offsetY: -18,
      style: {
        fontSize: "11px",
        fontFamily: CHART_FONT_DUCO,
        colors: [axisColors(isDark)],
      },
    },
    grid: {
      borderColor: gridColor(isDark),
      padding: { left: 4, right: 4 },
    },
    xaxis: {
      categories,
      axisBorder: { show: false },
      axisTicks: { show: false },
      labels: { style: { colors: axisColors(isDark), fontFamily: CHART_FONT_DUCO } },
    },
    yaxis: {
      labels: {
        style: { colors: axisColors(isDark), fontFamily: CHART_FONT_DUCO },
      },
    },
    legend: { show: false },
  };
}