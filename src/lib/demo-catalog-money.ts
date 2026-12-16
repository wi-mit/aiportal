import { formatUsdDemoAmount } from "@/components/main/billing/lib/money";
import type { BillingCurrency } from "@/lib/billing-currency";

/** Demo catalog amounts (USD-shaped); displayed in the active billing currency. */
export const DEMO_ELASTIC_GPU_HOUR_USD = 2.4;
export const DEMO_ELASTIC_STORAGE_HOUR_USD = 0.08;
export const DEMO_ELASTIC_TOTAL_HOUR_USD = 2.48;
export const DEMO_ELASTIC_MONTHLY_730_USD = 1810.4;

/** Infrastructure overview KPI — current hourly burn (USD-shaped demo amount). */
export const DEMO_INFRA_CURRENT_BURN_RATE_HOUR_USD = 0;

export const DEMO_ECOMMERCE_EARNED_USD = 3287;
export const DEMO_ECOMMERCE_TARGET_USD = 20_000;
export const DEMO_ECOMMERCE_REVENUE_USD = 70_000;
export const DEMO_ECOMMERCE_TODAY_USD = 30_000;

export function formatDemoHourlyRate(
  amountUsd: number,
  currency: BillingCurrency,
  locale = "en",
): string {
  return `${formatUsdDemoAmount(amountUsd, currency, locale)} / hour`;
}

export function formatDemoHourlyTotal(
  amountUsd: number,
  currency: BillingCurrency,
  locale = "en",
): string {
  return formatUsdDemoAmount(amountUsd, currency, locale);
}

export function formatDemoCompactMoney(
  amountUsd: number,
  currency: BillingCurrency,
  locale = "en",
): string {
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(amountUsd);
}

export function formatDemoMonthlyEstimateLine(
  amountUsd: number,
  currency: BillingCurrency,
  locale = "en",
): string {
  return formatUsdDemoAmount(amountUsd, currency, locale);
}