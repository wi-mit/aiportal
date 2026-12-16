import {
  BILLING_STORAGE_KEYS,
  readJsonStorage,
  writeJsonStorage,
} from "@/components/main/billing/lib/persistence";
import { createInitialBillingState } from "@/components/main/billing/mock/seed";
import type { BillingState } from "@/components/main/billing/mock/types";

export type BillingCurrency = "AED" | "USD";

export const DEFAULT_BILLING_CURRENCY: BillingCurrency = "AED";

export const SUPPORTED_BILLING_CURRENCIES: readonly {
  code: BillingCurrency;
  labelKey: "AED" | "USD";
}[] = [
  { code: "AED", labelKey: "AED" },
  { code: "USD", labelKey: "USD" },
] as const;

export function isBillingCurrency(value: unknown): value is BillingCurrency {
  return value === "AED" || value === "USD";
}

/** Client-safe read of persisted billing account currency (SSR → default). */
export function readAccountCurrencyFromStorage(): BillingCurrency {
  const state = readJsonStorage<{ account?: { currency?: string } } | null>(
    BILLING_STORAGE_KEYS.state,
    null,
  );
  const code = state?.account?.currency;
  return isBillingCurrency(code) ? code : DEFAULT_BILLING_CURRENCY;
}

/** Update account currency in billing localStorage and broadcast sync (no BillingProvider). */
export function persistAccountCurrency(currency: BillingCurrency): void {
  const existing = readJsonStorage<BillingState | null>(BILLING_STORAGE_KEYS.state, null);
  const base = existing?.version ? existing : createInitialBillingState();
  const next: BillingState = {
    ...base,
    version: Math.max(base.version ?? 0, 5),
    account: {
      ...base.account,
      currency,
      updatedAt: new Date().toISOString(),
    },
  };
  writeJsonStorage(BILLING_STORAGE_KEYS.state, next);
}