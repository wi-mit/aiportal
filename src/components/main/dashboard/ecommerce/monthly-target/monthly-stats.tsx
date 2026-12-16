"use client";

import { ArrowDownIcon, ArrowUpIcon } from "@/icons";
import { useClientBillingCurrency } from "@/components/main/billing/hooks/use-client-billing-currency";
import {
  DEMO_ECOMMERCE_REVENUE_USD,
  DEMO_ECOMMERCE_TARGET_USD,
  DEMO_ECOMMERCE_TODAY_USD,
  formatDemoCompactMoney,
} from "@/lib/demo-catalog-money";
import { useTranslations } from "next-intl";

interface StatProps {
  label: string;
  value: string;
  trend: "up" | "down";
}

function Stat({ label, value, trend }: StatProps) {
  return (
    <div>
      <p className="mb-1 text-center text-xs text-gray-500 sm:text-sm dark:text-gray-400">
        {label}
      </p>
      <p className="kpi-value-duco flex items-center justify-center gap-1 text-base text-gray-800 sm:text-lg dark:text-white/90">
        {value}
        {trend === "up" ? (
          <ArrowUpIcon className="text-brand-cyan-500" />
        ) : (
          <ArrowDownIcon className="text-brand-magenta-500" />
        )}
      </p>
    </div>
  );
}

export default function MonthlyStats() {
  const t = useTranslations("ecommerce.monthlyTarget");
  const currency = useClientBillingCurrency();

  return (
    <div className="flex items-center justify-center gap-5 px-6 py-3 sm:gap-8 sm:py-5">
      <Stat
        label={t("target")}
        value={formatDemoCompactMoney(DEMO_ECOMMERCE_TARGET_USD, currency)}
        trend="down"
      />
      <div className="h-7 w-px bg-gray-200 dark:bg-gray-800" />
      <Stat
        label={t("revenue")}
        value={formatDemoCompactMoney(DEMO_ECOMMERCE_REVENUE_USD, currency)}
        trend="up"
      />
      <div className="h-7 w-px bg-gray-200 dark:bg-gray-800" />
      <Stat
        label={t("today")}
        value={formatDemoCompactMoney(DEMO_ECOMMERCE_TODAY_USD, currency)}
        trend="up"
      />
    </div>
  );
}
