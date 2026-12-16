"use client";

import ChartAxisUnitHint, {
  type ChartAxisUnit,
} from "@/components/common/chart-axis-unit-hint";
import ChartHeaderAside from "@/components/common/chart-header-aside";
import SectionCard from "@/components/common/section-card";
import { useTheme } from "@/context/theme-context";
import type { ApexOptions } from "apexcharts";
import { useMemo } from "react";
import dynamic from "next/dynamic";

const ReactApexChart = dynamic(() => import("react-apexcharts"), { ssr: false });

interface NotebookTelemetryChartProps {
  title: string;
  axisUnit: ChartAxisUnit;
  categories: string[];
  data: number[];
  color: string;
  max?: number;
}

export default function NotebookTelemetryChart({
  title,
  axisUnit,
  categories,
  data,
  color,
  max = 100,
}: NotebookTelemetryChartProps) {
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const options: ApexOptions = useMemo(
    () => ({
      chart: {
        type: "area",
        fontFamily: "Poppins, sans-serif",
        toolbar: { show: false },
        zoom: { enabled: false },
        parentHeightOffset: 0,
        width: "100%",
        sparkline: { enabled: false },
      },
      colors: [color],
      fill: {
        type: "gradient",
        gradient: {
          shadeIntensity: 0.35,
          opacityFrom: 0.45,
          opacityTo: 0.05,
          stops: [0, 90, 100],
        },
      },
      stroke: { curve: "smooth", width: 2 },
      dataLabels: { enabled: false },
      grid: {
        borderColor: isDark ? "#344054" : "#E4E7EC",
        strokeDashArray: 4,
      },
      xaxis: {
        categories,
        labels: {
          style: { colors: isDark ? "#98A2B3" : "#667085", fontSize: "11px" },
          rotate: -35,
        },
        axisBorder: { show: false },
        axisTicks: { show: false },
      },
      yaxis: {
        min: 0,
        max,
        labels: {
          formatter: (value) => `${Math.round(value)}%`,
          style: { colors: isDark ? "#98A2B3" : "#667085", fontSize: "11px" },
        },
      },
      markers: {
        size: 0,
        hover: { size: 4 },
      },
      tooltip: { theme: isDark ? "dark" : "light" },
    }),
    [categories, color, isDark, max],
  );

  return (
    <SectionCard
      title={title}
      compact
      className="min-w-0"
      headerAside={
        <ChartHeaderAside>
          <ChartAxisUnitHint unit={axisUnit} />
        </ChartHeaderAside>
      }
    >
      <div className="min-w-0 w-full touch-pan-y">
        <ReactApexChart
          type="area"
          height={220}
          width="100%"
          options={options}
          series={[{ name: title, data }]}
        />
      </div>
    </SectionCard>
  );
}