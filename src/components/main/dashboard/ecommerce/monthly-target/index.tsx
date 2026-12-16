"use client";

import { useTheme } from "@/context/theme-context";
import { BRAND_PRIMARY, BRAND_PRIMARY_MUTED } from "@/lib/brand-colors";
import { CHART_FONT_DUCO } from "@/lib/chart-typography";
import { ApexOptions } from "apexcharts";
import { useClientBillingCurrency } from "@/components/main/billing/hooks/use-client-billing-currency";
import { DEMO_ECOMMERCE_EARNED_USD } from "@/lib/demo-catalog-money";
import { formatUsdDemoAmount } from "@/components/main/billing/lib/money";
import { useTranslations } from "next-intl";
import dynamic from "next/dynamic";
import CardHeader from "./card-header";
import MonthlyStats from "./monthly-stats";

// Dynamically import the ReactApexChart component
const ReactApexChart = dynamic(() => import("react-apexcharts"), {
  ssr: false,
});

export default function MonthlyTarget() {
  const { theme } = useTheme();
  const t = useTranslations("ecommerce.monthlyTarget");
  const currency = useClientBillingCurrency();

  const series = [75.55];
  const options: ApexOptions = {
    colors: [BRAND_PRIMARY_MUTED],
    chart: {
      fontFamily: CHART_FONT_DUCO,
      type: "radialBar",
      height: 330,
      sparkline: {
        enabled: true,
      },
    },
    plotOptions: {
      radialBar: {
        startAngle: -90,
        endAngle: 90,
        hollow: {
          size: "80%",
        },
        track: {
          background: theme === "dark" ? "#1E2640" : "#E4E7EC",
          strokeWidth: "100%",
          margin: 5, // margin is in pixels
        },
        dataLabels: {
          name: {
            show: false,
          },
          value: {
            fontSize: "36px",
            fontWeight: "600",
            offsetY: -35,
            color: theme === "dark" ? "#FFFFFF" : "#1D2939",
            formatter: function (val: number) {
              return val + "%";
            },
          },
        },
      },
    },
    fill: {
      type: "gradient",
      gradient: {
        shade: "light",
        type: "horizontal",
        shadeIntensity: 0.5,
        gradientToColors: [BRAND_PRIMARY],
        inverseColors: false,
        opacityFrom: 1,
        opacityTo: 1,
        stops: [0, 100],
        colorStops: [
          {
            offset: 0,
            color: BRAND_PRIMARY_MUTED,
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
    stroke: {
      lineCap: "round",
    },
    labels: ["Progress"],
  };

  return (
    <div className="flex h-full flex-col justify-between rounded-md border border-gray-200 bg-gray-100 dark:border-gray-800 dark:bg-white/3">
      <div className="shadow-default flex flex-1 flex-col justify-between rounded-md bg-white px-5 pt-5 pb-5 sm:px-6 sm:pt-6 sm:pb-11 dark:bg-gray-900">
        <CardHeader />

        <div>
          <div className="relative">
            <div className="max-h-45 overflow-hidden" id="chartDarkStyle">
              <ReactApexChart
                options={options}
                series={series}
                type="radialBar"
                height={330}
              />
            </div>

            <span className="absolute bottom-2.5 left-1/2 -translate-x-1/2 rounded-full bg-brand-cyan-50 px-3 py-1 text-xs font-medium text-brand-cyan-600 dark:bg-brand-cyan-500/15 dark:text-brand-cyan-500">
              +10%
            </span>
          </div>
          <p className="mx-auto mt-4.5 w-full max-w-95 text-center text-sm text-gray-500 sm:text-base dark:text-gray-400">
            {t("earned", { amount: formatUsdDemoAmount(DEMO_ECOMMERCE_EARNED_USD, currency) })}
          </p>
        </div>
      </div>

      <MonthlyStats />
    </div>
  );
}
