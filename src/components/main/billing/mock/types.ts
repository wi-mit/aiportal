import type { BillingCurrency } from "@/lib/billing-currency";

export type { BillingCurrency };

export type BillingServiceType =
  | "gpu-instances"
  | "notebooks"
  | "hosted-ai"
  | "model-deployments"
  | "block-storage"
  | "snapshots"
  | "object-storage"
  | "networking";

export type UsageRecordStatus = "estimated" | "finalized";

export type ChargeType = "compute" | "storage" | "inference" | "networking" | "other";

export type InvoicePaymentStatus =
  | "draft"
  | "issued"
  | "paid"
  | "partially_paid"
  | "overdue"
  | "void";

export type PaymentStatus = "succeeded" | "pending" | "failed" | "refunded";

export type BudgetStatus = "within" | "approaching" | "exceeded";

export type BillingRateStatus = "active" | "scheduled" | "deprecated";

export interface BillingRate {
  id: string;
  serviceType: BillingServiceType;
  meterKey: string;
  regionId: string;
  unit: string;
  rateBasis: string;
  unitRateMinor: number;
  currency: BillingCurrency;
  chargeType: ChargeType;
  status: BillingRateStatus;
  effectiveFrom: string;
  updatedAt: string;
}

export interface BillingAccount {
  id: string;
  organizationId: string;
  billingStatus: "active" | "suspended";
  currency: BillingCurrency;
  billingCycle: "monthly";
  creditBalanceMinor: number | null;
  createdAt: string;
  updatedAt: string;
}

export interface UsageRecord {
  id: string;
  organizationId: string;
  projectId?: string;
  serviceType: BillingServiceType;
  resourceType: string;
  resourceId: string;
  resourceNameSnapshot: string;
  regionId: string;
  meterType: string;
  quantity: number;
  unit: string;
  usageStart: string;
  usageEnd: string;
  unitRateMinor: number;
  rateBasis: string;
  costAmountMinor: number;
  currency: BillingCurrency;
  chargeType: ChargeType;
  recordStatus: UsageRecordStatus;
  invoiceId?: string;
}

export interface BillingBudget {
  id: string;
  organizationId: string;
  name: string;
  scope: "organization" | "service" | "project";
  scopeService?: BillingServiceType;
  scopeProjectId?: string;
  limitAmountMinor: number;
  currency: BillingCurrency;
  period: "monthly";
  thresholds: number[];
  notificationRecipients: string[];
  status: BudgetStatus;
  createdAt: string;
  updatedAt: string;
}

export interface BudgetEvent {
  id: string;
  budgetId: string;
  thresholdPct: number;
  message: string;
  timestamp: string;
}

export interface InvoiceLineItem {
  id: string;
  description: string;
  serviceType?: BillingServiceType;
  resourceId?: string;
  quantity: number;
  unit: string;
  unitRateMinor: number;
  amountMinor: number;
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  billingAccountId: string;
  organizationId: string;
  billingPeriodStart: string;
  billingPeriodEnd: string;
  issuedAt: string;
  dueAt: string;
  currency: BillingCurrency;
  lineItems: InvoiceLineItem[];
  subtotalMinor: number;
  creditsAppliedMinor: number;
  taxAmountMinor: number | null;
  taxConfigured: boolean;
  totalMinor: number;
  paymentStatus: InvoicePaymentStatus;
  isSample: boolean;
}

export interface PaymentRecord {
  id: string;
  invoiceId: string;
  invoiceNumber: string;
  amountMinor: number;
  currency: BillingCurrency;
  methodLabel: string;
  paymentDate: string;
  status: PaymentStatus;
  externalReference?: string;
}

export interface BillingProfile {
  organizationId: string;
  legalBusinessName: string;
  billingEmail: string;
  contactPhone?: string;
  country: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  stateEmirate: string;
  postalCode?: string;
  taxRegistrationNumber?: string;
  invoiceDelivery: "email";
  notifications: {
    invoiceIssued: boolean;
    paymentReminders: boolean;
    budgetAlerts: boolean;
    usageSummaries: boolean;
  };
  updatedAt: string;
}

export interface BillingState {
  version: number;
  account: BillingAccount;
  usageRecords: UsageRecord[];
  rates: BillingRate[];
  budgets: BillingBudget[];
  budgetEvents: BudgetEvent[];
  invoices: Invoice[];
  payments: PaymentRecord[];
  profile: BillingProfile;
}