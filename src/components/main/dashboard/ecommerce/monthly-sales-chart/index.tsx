"use client";

import { ScrollArea } from "@/components/ui/scroll-area";
import { useTheme } from "@/context/theme-context";
import { BRAND_PRIMARY, BRAND_PURPLE } from "@/lib/brand-colors";
import { CHART_FONT_DUCO } from "@/lib/chart-typography";
import { ApexOptions } from "apexcharts";
import { useTranslations } from "next-intl";
import dynamic from "next/dynamic";
import CardHeader from "./card-header";
import { monthKeys, monthlySalesData } from "./data";

// Dynamically import the ReactApexChart component
const ReactApexChart = dynamic(() => import("react-apexcharts"), {
  ssr: false,
});

export default function MonthlySalesChart() {
  const { theme } = useTheme();
  const t = useTranslations("ecommerce");
  const options: ApexOptions = {
    colors: [BRAND_PRIMARY],
    chart: {
      fontFamily: CHART_FONT_DUCO,
      type: "bar",
      height: 200,
      toolbar: {
        show: false,
      },
    },
    plotOptions: {
      bar: {
        horizontal: false,
        columnWidth: "38%",
        borderRadius: 8,
        borderRadiusApplication: "around",
        dataLabels: {
          position: "top",
        },
      },
    },
    dataLabels: {
      enabled: true,
      formatter: (val: number) => `${(val / 100).toFixed(1)}%`,
      offsetY: -20,
      style: {
        fontSize: "12px",
        fontFamily: CHART_FONT_DUCO,
        fontWeight: 400,
        colors: [theme === "dark" ? "#94A3B8" : "#364153"],
      },
      dropShadow: {
        enabled: false,
      },
    },
    stroke: {
      show: false,
    },
    xaxis: {
      categories: monthKeys.map((key) => t(`months.${key}`)),
      axisBorder: {
        show: false,
      },
      axisTicks: {
        show: false,
      },
      labels: {
        style: {
          colors: theme === "dark" ? "#94A3B8" : "#364153",
          fontFamily: CHART_FONT_DUCO,
        },
      },
    },
    legend: {
      show: false,
    },
    yaxis: {
      max: 420,
      min: 0,
      tickAmount: 4,
      labels: {
        show: false,
      },
    },
    grid: {
      borderColor: theme === "dark" ? "#1E2640" : "#F3F4F6",
      strokeDashArray: 0,
      padding: {
        left: -10,
        right: 0,
      },
      yaxis: {
        lines: {
          show: true,
        },
      },
      xaxis: {
        lines: {
          show: false,
        },
      },
    },
    fill: {
      type: "gradient",
      gradient: {
        type: "vertical",
        shadeIntensity: 1,
        opacityFrom: 1,
        opacityTo: 1,
        stops: [0, 100],
        colorStops: [
          {
            offset: 0,
            color: BRAND_PURPLE,
            opacity: 1,
          },
          {
            offset: 100,
            color: BRAND_PRIMARY,
            opacity: 1,
          },
        ],
      },
    },
    tooltip: {
      x: {
        show: false,
      },
      y: {
        formatter: (val: number) => `${(val / 100).toFixed(1)}%`,
      },
    },
  };
  const series = [
    {
      name: t("monthlySales.series"),
      data: [...monthlySalesData],
    },
  ];

  return (
    <div className="overflow-hidden rounded-md border border-gray-200 bg-white px-5 pt-5 pb-5 sm:px-6 sm:pt-6 sm:pb-5 dark:border-gray-800 dark:bg-white/3">
      <CardHeader />

      <ScrollArea className="max-w-full">
        <div className="min-w-162.5 xl:min-w-full">
          <ReactApexChart
            options={options}
            series={series}
            type="bar"
            height={200}
          />
        </div>
      </ScrollArea>
    </div>
  );
}
