import {
  DEMO_BILLING_ORGANIZATION_PROFILE,
  shouldRefreshDemoBillingProfile,
} from "../mock/demo-billing-profile";
import { mergeRatesWithSeed } from "../mock/rates-seed";
import { buildGitexInvoiceNumber, isLegacyPreviewInvoiceNumber } from "./invoice-number";
import {
  buildBillingBudgetSeed,
  createInitialBillingState,
  DEFAULT_BILLING_ACCOUNT_ID,
} from "../mock/seed";
import type { BillingState } from "../mock/types";

import {
  DEFAULT_BILLING_CURRENCY,
  isBillingCurrency,
} from "@/lib/billing-currency";

const CURRENT_VERSION = 12;
const LEGACY_BILLING_ACCOUNT_IDS = new Set(["bac-demo-1", "bac-gitex-1"]);

function syncEntityCurrencies(
  state: BillingState,
  currency: BillingState["account"]["currency"],
): BillingState {
  return {
    ...state,
    rates: (state.rates ?? []).map((r) => ({ ...r, currency })),
    budgets: state.budgets.map((b) => ({ ...b, currency })),
    usageRecords: state.usageRecords.map((u) => ({ ...u, currency })),
    invoices: state.invoices.map((inv) => ({ ...inv, currency })),
    payments: state.payments.map((p) => ({ ...p, currency })),
  };
}

function applyZeroSpendSeed(state: BillingState): BillingState {
  const fresh = createInitialBillingState();
  return {
    ...state,
    usageRecords: fresh.usageRecords,
    invoices: fresh.invoices,
    payments: fresh.payments,
    budgets: fresh.budgets,
    budgetEvents: [],
    account: {
      ...state.account,
      creditBalanceMinor: 0,
      updatedAt: new Date().toISOString(),
    },
    rates: mergeRatesWithSeed(state.rates),
  };
}

function applyPortalRatesCatalog(state: BillingState): BillingState {
  return {
    ...state,
    rates: mergeRatesWithSeed(state.rates),
  };
}

function applyZeroBudgetDummySeed(state: BillingState): BillingState {
  return {
    ...state,
    budgets: buildBillingBudgetSeed(),
    budgetEvents: [],
  };
}

function applyGitexInvoiceNumbers(state: BillingState): BillingState {
  const invoices = state.invoices.map((inv) => {
    if (!isLegacyPreviewInvoiceNumber(inv.invoiceNumber)) {
      return inv;
    }
    return {
      ...inv,
      invoiceNumber: buildGitexInvoiceNumber(inv.issuedAt, inv.id),
    };
  });
  const numberById = new Map(invoices.map((inv) => [inv.id, inv.invoiceNumber]));
  return {
    ...state,
    invoices,
    payments: state.payments.map((p) => {
      if (!isLegacyPreviewInvoiceNumber(p.invoiceNumber)) {
        return p;
      }
      const fromId = numberById.get(p.invoiceId);
      return {
        ...p,
        invoiceNumber:
          fromId ?? buildGitexInvoiceNumber(p.paymentDate, p.invoiceId),
      };
    }),
  };
}

export function normalizeBillingState(raw: BillingState): BillingState {
  const fromVersion = raw.version ?? 0;
  let next = { ...raw };

  if (!next.rates || fromVersion < 2) {
    next = {
      ...next,
      rates: mergeRatesWithSeed(next.rates),
    };
  }

  if (fromVersion < 8) {
    next = applyZeroSpendSeed(next);
  }

  if (fromVersion < 9) {
    next = applyPortalRatesCatalog(next);
  }

  if (fromVersion < 10) {
    next = applyZeroBudgetDummySeed(next);
  }

  if (fromVersion < 11) {
    next = applyGitexInvoiceNumbers(next);
  }

  if (LEGACY_BILLING_ACCOUNT_IDS.has(next.account?.id ?? "")) {
    next = {
      ...next,
      account: {
        ...next.account,
        id: DEFAULT_BILLING_ACCOUNT_ID,
        updatedAt: new Date().toISOString(),
      },
      invoices: next.invoices.map((inv) =>
        LEGACY_BILLING_ACCOUNT_IDS.has(inv.billingAccountId)
          ? { ...inv, billingAccountId: DEFAULT_BILLING_ACCOUNT_ID }
          : inv,
      ),
    };
  }

  if (fromVersion < CURRENT_VERSION || shouldRefreshDemoBillingProfile(next.profile)) {
    next = {
      ...next,
      profile: {
        ...next.profile,
        ...DEMO_BILLING_ORGANIZATION_PROFILE,
        notifications: next.profile.notifications,
        invoiceDelivery: next.profile.invoiceDelivery,
        organizationId: next.profile.organizationId,
        updatedAt: new Date().toISOString(),
      },
    };
  }

  if (!isBillingCurrency(next.account?.currency)) {
    next = {
      ...next,
      account: {
        ...next.account,
        currency: DEFAULT_BILLING_CURRENCY,
        updatedAt: new Date().toISOString(),
      },
    };
  }

  const accountCurrency = next.account.currency;

  if (fromVersion < 5) {
    next = syncEntityCurrencies(next, accountCurrency);
  }

  next = { ...next, version: CURRENT_VERSION };

  return next;
}