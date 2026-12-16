import type { ApexOptions } from "apexcharts";
import { BRAND_KIT_DARK_GREY, CHART_AXIS_DARK } from "@/lib/brand-colors";
import { CHART_FONT_UI } from "@/lib/chart-typography";

export interface ApexLabeledDonutExternalLabelOpts {
  seriesIndex: number;
  percent: number;
  value: number;
}

export interface BuildApexLabeledDonutOptionsParams {
  isDark: boolean;
  labels: string[];
  colors: string[];
  chartWidth?: number;
  formatValue?: (val: number) => string;
  formatExternalLabel?: (
    name: string,
    opts: ApexLabeledDonutExternalLabelOpts,
  ) => string | string[];
  zeroValuePlaceholder?: boolean;
}

export function buildApexLabeledDonutOptions({
  isDark,
  labels,
  colors,
  chartWidth = 480,
  formatValue,
  formatExternalLabel,
  zeroValuePlaceholder = false,
}: BuildApexLabeledDonutOptionsParams): ApexOptions {
  const foreColor = isDark ? CHART_AXIS_DARK : BRAND_KIT_DARK_GREY;
  const sliceStroke = isDark ? "#111827" : "#ffffff";

  return {
    chart: {
      width: chartWidth,
      type: "donut",
      fontFamily: CHART_FONT_UI,
      foreColor,
      toolbar: { show: false },
      redrawOnParentResize: true,
    },
    theme: {
      mode: isDark ? "dark" : "light",
    },
    colors,
    labels,
    legend: {
      show: false,
    },
    stroke: {
      width: 2,
      colors: [sliceStroke],
    },
    states: {
      hover: { filter: { type: "none" } },
      active: { filter: { type: "none" } },
    },
    dataLabels: {
      enabled: true,
      formatter: () => "",
      style: {
        fontSize: "12px",
        fontFamily: CHART_FONT_UI,
        fontWeight: 600,
        colors: ["#ffffff"],
      },
      dropShadow: { enabled: false },
    },
    tooltip: {
      enabled: !zeroValuePlaceholder,
      fillSeriesColor: false,
      theme: isDark ? "dark" : "light",
      style: {
        fontSize: "12px",
        fontFamily: CHART_FONT_UI,
      },
      ...(!zeroValuePlaceholder
        ? {
            y: {
              formatter: (val: number) =>
                formatValue ? formatValue(val) : val.toLocaleString(),
            },
          }
        : {}),
    },
    plotOptions: {
      pie: {
        expandOnClick: false,
        dataLabels: {
          minAngleToShowLabel: 12,
          external: {
            show: true,
            fontSize: "12px",
            fontFamily: CHART_FONT_UI,
            fontWeight: 500,
            color: foreColor,
            ...(formatExternalLabel ? { formatter: formatExternalLabel } : {}),
          },
        },
      },
    },
    responsive: [
      {
        breakpoint: 480,
        options: {
          chart: {
            width: 320,
          },
        },
      },
    ],
  };
}
