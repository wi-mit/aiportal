"use client";

import type { BillingCurrency } from "@/lib/billing-currency";
import { useTranslations } from "next-intl";

export type ChartAxisUnit =
  | "percent"
  | "countK"
  | "milliseconds"
  | "count"
  | "gigabytes";

type ChartAxisUnitHintProps =
  | {
      unit: ChartAxisUnit;
      currency?: never;
    }
  | {
      unit?: never;
      currency: BillingCurrency;
    };

export default function ChartAxisUnitHint(props: ChartAxisUnitHintProps) {
  const t = useTranslations("common.chartAxisUnit");

  const label =
    "currency" in props ? `(${props.currency})` : t(props.unit);

  return (
    <span className="text-muted-foreground-xs hidden font-medium tabular-nums sm:inline">
      {label}
    </span>
  );
}