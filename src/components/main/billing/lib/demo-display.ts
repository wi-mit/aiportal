import type { BillingCurrency } from "../mock/types";
import { formatBillingMoney, formatRateMinor } from "./money";

/** Operational tables and wizards show zero amounts; dashboards keep seed/analytics amounts. */
export const DEMO_BILLING_TABLE_AMOUNT_MINOR = 0;

export function formatTableMoney(currency: BillingCurrency, locale = "en"): string {
  return formatBillingMoney(DEMO_BILLING_TABLE_AMOUNT_MINOR, currency, locale);
}

export function formatTableRateMinor(
  currency: BillingCurrency,
  basis: string,
  locale = "en",
): string {
  return formatRateMinor(DEMO_BILLING_TABLE_AMOUNT_MINOR, currency, basis, locale);
}

const COMPACT_RATE_BASIS: Record<string, string> = {
  "per GPU-hour": "/GPU-hr",
  "per replica-hour": "/replica-hr",
  "per compute-hour": "/hr",
  "per 1M tokens": "/1M tok",
  "per request": "/req",
  "per GB-month": "/GB-mo",
  "per TB-month": "/TB-mo",
};

function compactRateBasis(basis: string): string {
  const trimmed = basis.trim();
  if (COMPACT_RATE_BASIS[trimmed]) {
    return COMPACT_RATE_BASIS[trimmed];
  }
  if (trimmed.startsWith("per ")) {
    return `/${trimmed.slice(4).replace(/\s+/g, "-")}`;
  }
  return trimmed;
}

/** Table cell: `AED 0.00/GPU-hr` instead of `AED 0.00 per GPU-hour`. */
export function formatTableRateCompact(
  currency: BillingCurrency,
  basis: string,
  locale = "en",
): string {
  const amount = formatTableMoney(currency, locale);
  return `${amount}${compactRateBasis(basis)}`;
}