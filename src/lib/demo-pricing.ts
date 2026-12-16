import type { BillingCurrency } from "@/lib/billing-currency";
import { DEFAULT_BILLING_CURRENCY } from "@/lib/billing-currency";
import { formatTableMoney } from "@/components/main/billing/lib/demo-display";

/**
 * Operational pricing display: $0 outside dashboard surfaces.
 * Do NOT use on: billing overview KPIs/charts, AI overview cost widgets, ecommerce demo dashboards.
 */

/** When false, hide wizard sidebar/review “estimated billing” blocks (GPU, notebook, elastic). */
export const SHOW_WIZARD_ESTIMATED_BILLING = false;

export function formatDemoZeroUsd(
  currency: BillingCurrency = DEFAULT_BILLING_CURRENCY,
  locale = "en",
): string {
  return formatTableMoney(currency, locale);
}

export function formatDemoZeroHourly(
  currency: BillingCurrency = DEFAULT_BILLING_CURRENCY,
  locale = "en",
): string {
  return `${formatDemoZeroUsd(currency, locale)} / hr`;
}

export function formatDemoZeroMonthlyEstimate(): string {
  return `~${formatDemoZeroUsd()}`;
}
