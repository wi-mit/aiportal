import type { BillingCurrency } from "../mock/types";

export function usdToMinor(amount: number): number {
  return Math.round(amount * 100);
}

export function minorToUsd(minor: number): number {
  return minor / 100;
}

export function sumMinor(values: number[]): number {
  return values.reduce((a, b) => a + b, 0);
}

export function formatBillingMoney(
  minor: number,
  currency: BillingCurrency,
  locale = "en",
): string {
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(minorToUsd(minor));
}

/** USD-shaped floats formatted in the active billing currency. */
export function formatUsdDemoAmount(
  amountUsd: number,
  currency: BillingCurrency,
  locale = "en",
): string {
  return formatBillingMoney(usdToMinor(amountUsd), currency, locale);
}

export function formatRateMinor(
  minor: number,
  currency: BillingCurrency,
  basis: string,
  locale = "en",
): string {
  return `${formatBillingMoney(minor, currency, locale)} ${basis}`;
}