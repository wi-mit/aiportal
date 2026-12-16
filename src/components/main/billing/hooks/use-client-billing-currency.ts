"use client";

import {
  BILLING_STORAGE_KEYS,
  readJsonStorage,
} from "../lib/persistence";
import {
  DEFAULT_BILLING_CURRENCY,
  isBillingCurrency,
  type BillingCurrency,
} from "@/lib/billing-currency";
import { useCallback, useEffect, useState } from "react";

function readCurrency(): BillingCurrency {
  const state = readJsonStorage<{ account?: { currency?: string } } | null>(
    BILLING_STORAGE_KEYS.state,
    null,
  );
  const code = state?.account?.currency;
  return isBillingCurrency(code) ? code : DEFAULT_BILLING_CURRENCY;
}

export function useClientBillingCurrency(): BillingCurrency {
  const [currency, setCurrency] = useState<BillingCurrency>(DEFAULT_BILLING_CURRENCY);

  const sync = useCallback(() => {
    setCurrency(readCurrency());
  }, []);

  useEffect(() => {
    sync();
    const onSync = () => sync();
    window.addEventListener("billing-module-sync", onSync);
    const onStorage = (e: StorageEvent) => {
      if (e.key === BILLING_STORAGE_KEYS.state) {
        sync();
      }
    };
    window.addEventListener("storage", onStorage);
    return () => {
      window.removeEventListener("billing-module-sync", onSync);
      window.removeEventListener("storage", onStorage);
    };
  }, [sync]);

  return currency;
}