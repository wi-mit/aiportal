"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { isBillingCurrency, persistAccountCurrency } from "@/lib/billing-currency";
import { normalizeBillingState } from "../lib/migrate-billing-state";
import type {
  BillingAccount,
  BillingBudget,
  BillingProfile,
  BillingRate,
  BillingState,
  UsageRecord,
} from "../mock/types";
import { BILLING_STORAGE_KEYS, readJsonStorage, writeJsonStorage } from "../lib/persistence";
import { createInitialBillingState } from "../mock/seed";
import {
  computeBudgetSpend,
  budgetUtilizationPct,
  deriveBudgetStatus,
} from "../lib/analytics";

interface BillingStoreValue {
  hydrated: boolean;
  state: BillingState;
  refresh: () => void;
  usageRecords: UsageRecord[];
  upsertBudget: (budget: BillingBudget) => void;
  deleteBudget: (id: string) => void;
  upsertRate: (rate: BillingRate) => void;
  deleteRate: (id: string) => void;
  updateProfile: (patch: Partial<BillingProfile>) => void;
  updateAccount: (patch: Partial<BillingAccount>) => void;
  recomputeBudgetStatuses: () => void;
}

const BillingContext = createContext<BillingStoreValue | null>(null);

function withRecomputedBudgets(state: BillingState): BillingState {
  const rates = state.rates ?? [];
  const budgets = state.budgets.map((b) => {
    const spend = computeBudgetSpend(b, state.usageRecords);
    const pct = budgetUtilizationPct(spend, b.limitAmountMinor);
    const status = deriveBudgetStatus(pct, b.thresholds);
    return { ...b, status, updatedAt: new Date().toISOString() };
  });
  return { ...state, rates, budgets };
}

export function BillingProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<BillingState>(() => createInitialBillingState());
  const [hydrated, setHydrated] = useState(false);

  const persist = useCallback((next: BillingState) => {
    const computed = withRecomputedBudgets(next);
    setState(computed);
    writeJsonStorage(BILLING_STORAGE_KEYS.state, computed);
  }, []);

  const refresh = useCallback(() => {
    const loaded = readJsonStorage<BillingState | null>(BILLING_STORAGE_KEYS.state, null);
    if (loaded?.version) {
      const normalized = normalizeBillingState(loaded);
      const computed = withRecomputedBudgets(normalized);
      setState(computed);
      if (
        normalized !== loaded ||
        loaded.version < 5 ||
        !loaded.rates ||
        !isBillingCurrency(loaded.account?.currency)
      ) {
        writeJsonStorage(BILLING_STORAGE_KEYS.state, computed);
      }
    } else {
      const seeded = withRecomputedBudgets(createInitialBillingState());
      setState(seeded);
      writeJsonStorage(BILLING_STORAGE_KEYS.state, seeded);
    }
  }, []);

  useEffect(() => {
    refresh();
    setHydrated(true);
    const onSync = () => refresh();
    window.addEventListener("billing-module-sync", onSync);
    const onStorage = (e: StorageEvent) => {
      if (e.key === BILLING_STORAGE_KEYS.state) {
        refresh();
      }
    };
    window.addEventListener("storage", onStorage);
    return () => {
      window.removeEventListener("billing-module-sync", onSync);
      window.removeEventListener("storage", onStorage);
    };
  }, [refresh]);

  const upsertBudget = useCallback(
    (budget: BillingBudget) => {
      persist({
        ...state,
        budgets: state.budgets.some((b) => b.id === budget.id)
          ? state.budgets.map((b) => (b.id === budget.id ? budget : b))
          : [budget, ...state.budgets],
      });
    },
    [persist, state],
  );

  const deleteBudget = useCallback(
    (id: string) => {
      persist({
        ...state,
        budgets: state.budgets.filter((b) => b.id !== id),
        budgetEvents: state.budgetEvents.filter((e) => e.budgetId !== id),
      });
    },
    [persist, state],
  );

  const upsertRate = useCallback(
    (rate: BillingRate) => {
      persist({
        ...state,
        rates: state.rates.some((r) => r.id === rate.id)
          ? state.rates.map((r) => (r.id === rate.id ? rate : r))
          : [rate, ...state.rates],
      });
    },
    [persist, state],
  );

  const deleteRate = useCallback(
    (id: string) => {
      persist({
        ...state,
        rates: state.rates.filter((r) => r.id !== id),
      });
    },
    [persist, state],
  );

  const updateProfile = useCallback(
    (patch: Partial<BillingProfile>) => {
      persist({
        ...state,
        profile: {
          ...state.profile,
          ...patch,
          notifications: {
            ...state.profile.notifications,
            ...patch.notifications,
          },
          updatedAt: new Date().toISOString(),
        },
      });
    },
    [persist, state],
  );

  const updateAccount = useCallback(
    (patch: Partial<BillingAccount>) => {
      if (patch.currency && isBillingCurrency(patch.currency)) {
        persistAccountCurrency(patch.currency);
        const loaded = readJsonStorage<BillingState | null>(BILLING_STORAGE_KEYS.state, null);
        if (loaded) {
          const computed = withRecomputedBudgets(loaded);
          setState(computed);
        }
        return;
      }
      persist({
        ...state,
        account: {
          ...state.account,
          ...patch,
          updatedAt: new Date().toISOString(),
        },
      });
    },
    [persist, state],
  );

  const recomputeBudgetStatuses = useCallback(() => {
    persist(state);
  }, [persist, state]);

  const value = useMemo<BillingStoreValue>(
    () => ({
      hydrated,
      state,
      refresh,
      usageRecords: state.usageRecords,
      upsertBudget,
      deleteBudget,
      upsertRate,
      deleteRate,
      updateProfile,
      updateAccount,
      recomputeBudgetStatuses,
    }),
    [
      hydrated,
      state,
      refresh,
      upsertBudget,
      deleteBudget,
      upsertRate,
      deleteRate,
      updateProfile,
      updateAccount,
      recomputeBudgetStatuses,
    ],
  );

  return <BillingContext.Provider value={value}>{children}</BillingContext.Provider>;
}

export function useBillingStore() {
  const ctx = useContext(BillingContext);
  if (!ctx) {
    throw new Error("useBillingStore must be used within BillingProvider");
  }
  return ctx;
}