"use client";

import { CHART_SERIES } from "@/lib/brand-colors";
import { CHART_FONT_DUCO } from "@/lib/chart-typography";
import { formatBillingMoney } from "../lib/money";
import type { BillingCurrency } from "../mock/types";
import dynamic from "next/dynamic";
import type { ApexOptions } from "apexcharts";

const ReactApexChart = dynamic(() => import("react-apexcharts"), { ssr: false });

interface BillingSpendChartProps {
  categories: string[];
  seriesMinor: number[];
  currency: BillingCurrency;
  height?: number;
}

function formatAxisDate(isoDate: string) {
  const [year, month, day] = isoDate.split("-").map(Number);
  if (!year || !month || !day) return isoDate;
  return new Date(year, month - 1, day).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
  });
}

export default function BillingSpendChart({
  categories,
  seriesMinor,
  currency,
  height = 280,
}: BillingSpendChartProps) {
  const series = seriesMinor.map((m) => m / 100);
  const labels = categories.map(formatAxisDate);
  const sparse = categories.length < 3;
  const many = categories.length > 10;
  const rotateAxis = categories.length > 5;

  const options: ApexOptions = {
    chart: {
      type: "area",
      toolbar: { show: false },
      fontFamily: CHART_FONT_DUCO,
      animations: { enabled: true, speed: 400 },
      zoom: { enabled: false },
      parentHeightOffset: 0,
      redrawOnParentResize: true,
      redrawOnWindowResize: true,
    },
    colors: [CHART_SERIES[0]],
    stroke: { curve: sparse ? "straight" : "smooth", width: 2 },
    fill: {
      type: "gradient",
      gradient: { opacityFrom: 0.35, opacityTo: 0.05 },
    },
    dataLabels: { enabled: false },
    markers: {
      size: sparse ? 6 : 0,
      hover: { size: 7 },
      strokeWidth: 0,
    },
    xaxis: {
      categories: labels,
      tickAmount: many ? 6 : undefined,
      labels: {
        rotate: rotateAxis ? -45 : 0,
        hideOverlappingLabels: many,
        trim: many,
        style: { fontSize: "11px" },
      },
    },
    yaxis: {
      labels: {
        maxWidth: 72,
        formatter: (v) => formatBillingMoney(Math.round(v * 100), currency),
        style: { fontSize: "11px" },
      },
    },
    tooltip: {
      y: {
        formatter: (v) => formatBillingMoney(Math.round(v * 100), currency),
      },
    },
    grid: {
      borderColor: "rgba(0,0,0,0.06)",
      padding: { left: 8, right: 8 },
    },
  };

  if (!series.length) {
    return <p className="text-muted-foreground-sm py-12 text-center text-sm">—</p>;
  }

  return (
    <div className="min-w-0 w-full max-w-full">
      <ReactApexChart
        key={categories.join("|")}
        type="area"
        height={height}
        width="100%"
        options={options}
        series={[{ name: "Cost", data: series }]}
      />
    </div>
  );
}
