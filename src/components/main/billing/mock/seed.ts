import { MOCK_ORGANIZATION } from "@/components/main/infrastructure/gpu-instances/mock/catalog";
import { DEMO_BILLING_ORGANIZATION_PROFILE } from "./demo-billing-profile";
import type { BillingState, BillingBudget, Invoice, UsageRecord } from "./types";
import { buildGitexInvoiceNumber } from "../lib/invoice-number";
import { RATE_CATALOG_SEED } from "./rates-seed";

const REGION = "aiportal-dso-dubai";
const PROJECT = "proj-gitex-production";
const ORG = MOCK_ORGANIZATION.id;
export const DEFAULT_BILLING_ACCOUNT_ID = "bac-ae-104829";

function usageEnd(daysAgo: number, hour = 12): string {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  d.setHours(hour, 0, 0, 0);
  return d.toISOString();
}

function usageStart(daysAgo: number, hours: number, hour = 12): string {
  const end = new Date(usageEnd(daysAgo, hour));
  return new Date(end.getTime() - hours * 3600_000).toISOString();
}

function zeroUsage(
  id: string,
  partial: Omit<UsageRecord, "id" | "organizationId" | "currency" | "unitRateMinor" | "costAmountMinor">,
): UsageRecord {
  return {
    id,
    organizationId: ORG,
    currency: "AED",
    unitRateMinor: 0,
    costAmountMinor: 0,
    ...partial,
  };
}

/** Usage aligned with GITEX console seeds (GPU, compute, models, harness, notebooks, managed AI, storage). Costs are zero. */
function buildUsageRecords(): UsageRecord[] {
  const records: UsageRecord[] = [
    zeroUsage("usg-gpu-llm-inf", {
      projectId: PROJECT,
      serviceType: "gpu-instances",
      resourceType: "gpu-instance",
      resourceId: "gpu-inst-1001",
      resourceNameSnapshot: "llm-inference-03",
      regionId: REGION,
      meterType: "GPU Compute",
      quantity: 18.5,
      unit: "GPU-hours",
      usageStart: usageStart(0, 18),
      usageEnd: usageEnd(0),
      rateBasis: "per GPU-hour",
      chargeType: "compute",
      recordStatus: "estimated",
    }),
    zeroUsage("usg-gpu-train", {
      projectId: PROJECT,
      serviceType: "gpu-instances",
      resourceType: "gpu-instance",
      resourceId: "gpu-inst-1002",
      resourceNameSnapshot: "train-cluster-a",
      regionId: REGION,
      meterType: "GPU Compute",
      quantity: 6,
      unit: "GPU-hours",
      usageStart: usageStart(1, 6),
      usageEnd: usageEnd(1),
      rateBasis: "per GPU-hour",
      chargeType: "compute",
      recordStatus: "finalized",
    }),
    zeroUsage("usg-cmp-gitex-01", {
      projectId: PROJECT,
      serviceType: "gpu-instances",
      resourceType: "compute-instance",
      resourceId: "cmp-inst-gitex-01",
      resourceNameSnapshot: "gpu-training-01",
      regionId: REGION,
      meterType: "GPU Compute",
      quantity: 12,
      unit: "GPU-hours",
      usageStart: usageStart(2, 12),
      usageEnd: usageEnd(2),
      rateBasis: "per GPU-hour",
      chargeType: "compute",
      recordStatus: "finalized",
    }),
    zeroUsage("usg-dep-qwen", {
      projectId: PROJECT,
      serviceType: "model-deployments",
      resourceType: "deployment",
      resourceId: "mdl-dep-seed-chat",
      resourceNameSnapshot: "qwen-model-user1",
      regionId: REGION,
      meterType: "Dedicated Inference Compute",
      quantity: 24,
      unit: "replica-hours",
      usageStart: usageStart(0, 24),
      usageEnd: usageEnd(0),
      rateBasis: "per replica-hour",
      chargeType: "compute",
      recordStatus: "estimated",
    }),
    zeroUsage("usg-dep-jais", {
      projectId: PROJECT,
      serviceType: "model-deployments",
      resourceType: "deployment",
      resourceId: "mdl-dep-seed-jais",
      resourceNameSnapshot: "jais-arabic-assist",
      regionId: REGION,
      meterType: "Dedicated Inference Compute",
      quantity: 48,
      unit: "replica-hours",
      usageStart: usageStart(1, 48),
      usageEnd: usageEnd(1),
      rateBasis: "per replica-hour",
      chargeType: "compute",
      recordStatus: "estimated",
    }),
    zeroUsage("usg-dep-deepseek", {
      projectId: PROJECT,
      serviceType: "model-deployments",
      resourceType: "deployment",
      resourceId: "mdl-dep-seed-deepseek",
      resourceNameSnapshot: "deepseek-reasoning-prod",
      regionId: REGION,
      meterType: "Dedicated Inference Compute",
      quantity: 36,
      unit: "replica-hours",
      usageStart: usageStart(2, 36),
      usageEnd: usageEnd(2),
      rateBasis: "per replica-hour",
      chargeType: "compute",
      recordStatus: "estimated",
    }),
    zeroUsage("usg-harness-chat", {
      projectId: PROJECT,
      serviceType: "model-deployments",
      resourceType: "harness",
      resourceId: "har-dep-seed-chat",
      resourceNameSnapshot: "chat-assist-prod",
      regionId: REGION,
      meterType: "Agentic Harness",
      quantity: 1_240_000,
      unit: "tokens",
      usageStart: usageStart(0, 24),
      usageEnd: usageEnd(0),
      rateBasis: "per 1M tokens",
      chargeType: "inference",
      recordStatus: "estimated",
    }),
    zeroUsage("usg-nb-vision", {
      projectId: PROJECT,
      serviceType: "notebooks",
      resourceType: "notebook",
      resourceId: "nb-vision-lab",
      resourceNameSnapshot: "Vision Research Workspace",
      regionId: REGION,
      meterType: "Notebook Compute",
      quantity: 8.2,
      unit: "compute-hours",
      usageStart: usageStart(1, 8),
      usageEnd: usageEnd(1),
      rateBasis: "per compute-hour",
      chargeType: "compute",
      recordStatus: "finalized",
    }),
    zeroUsage("usg-nb-nlp", {
      projectId: PROJECT,
      serviceType: "notebooks",
      resourceType: "notebook",
      resourceId: "nb-nlp-scratch",
      resourceNameSnapshot: "NLP Experiments",
      regionId: REGION,
      meterType: "Notebook Compute",
      quantity: 3.5,
      unit: "compute-hours",
      usageStart: usageStart(3, 4),
      usageEnd: usageEnd(3),
      rateBasis: "per compute-hour",
      chargeType: "compute",
      recordStatus: "finalized",
    }),
    zeroUsage("usg-managed-auditor", {
      projectId: PROJECT,
      serviceType: "hosted-ai",
      resourceType: "managed-workload",
      resourceId: "llm-auditor",
      resourceNameSnapshot: "LLM Auditor",
      regionId: REGION,
      meterType: "Managed AI Invocation",
      quantity: 420,
      unit: "requests",
      usageStart: usageStart(2, 24),
      usageEnd: usageEnd(2),
      rateBasis: "per request",
      chargeType: "inference",
      recordStatus: "finalized",
    }),
  ];

  return records;
}

function buildInvoices(): Invoice[] {
  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const issuedAt = now.toISOString();

  return [
    {
      id: "inv-current-draft",
      invoiceNumber: buildGitexInvoiceNumber(issuedAt, "inv-current-draft"),
      billingAccountId: DEFAULT_BILLING_ACCOUNT_ID,
      organizationId: ORG,
      billingPeriodStart: monthStart.toISOString(),
      billingPeriodEnd: now.toISOString(),
      issuedAt,
      dueAt: new Date(now.getFullYear(), now.getMonth() + 1, 15).toISOString(),
      currency: "AED",
      lineItems: [],
      subtotalMinor: 0,
      creditsAppliedMinor: 0,
      taxAmountMinor: null,
      taxConfigured: false,
      totalMinor: 0,
      paymentStatus: "issued",
      isSample: false,
    },
  ];
}

function budgetRow(
  partial: Pick<BillingBudget, "id" | "name" | "scope"> &
    Partial<Pick<BillingBudget, "scopeService" | "scopeProjectId">>,
): BillingBudget {
  const now = new Date().toISOString();
  return {
    organizationId: ORG,
    currency: "AED",
    period: "monthly",
    limitAmountMinor: 0,
    thresholds: [50, 80, 100],
    notificationRecipients: [DEMO_BILLING_ORGANIZATION_PROFILE.billingEmail],
    status: "within",
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: now,
    ...partial,
  };
}

/** Sample budgets at zero spend and zero limits (GITEX portal). */
export function buildBillingBudgetSeed(): BillingBudget[] {
  return [
    budgetRow({
      id: "bud-org-monthly",
      name: "Organization — monthly spend",
      scope: "organization",
    }),
    budgetRow({
      id: "bud-svc-gpu",
      name: "GPU as a Service",
      scope: "service",
      scopeService: "gpu-instances",
    }),
    budgetRow({
      id: "bud-svc-models",
      name: "Model Service",
      scope: "service",
      scopeService: "model-deployments",
    }),
    budgetRow({
      id: "bud-svc-notebooks",
      name: "Notebooks",
      scope: "service",
      scopeService: "notebooks",
    }),
    budgetRow({
      id: "bud-svc-managed-ai",
      name: "Managed AI",
      scope: "service",
      scopeService: "hosted-ai",
    }),
  ];
}

function buildBudgets(): BillingBudget[] {
  return buildBillingBudgetSeed();
}

export function createInitialBillingState(): BillingState {
  const now = new Date().toISOString();
  const invoices = buildInvoices();

  return {
    version: 12,
    account: {
      id: DEFAULT_BILLING_ACCOUNT_ID,
      organizationId: ORG,
      billingStatus: "active",
      currency: "AED",
      billingCycle: "monthly",
      creditBalanceMinor: 0,
      createdAt: now,
      updatedAt: now,
    },
    usageRecords: buildUsageRecords(),
    rates: RATE_CATALOG_SEED.map((r) => ({ ...r })),
    budgets: buildBudgets(),
    budgetEvents: [],
    invoices,
    payments: [],
    profile: {
      organizationId: ORG,
      ...DEMO_BILLING_ORGANIZATION_PROFILE,
      invoiceDelivery: "email",
      notifications: {
        invoiceIssued: true,
        paymentReminders: true,
        budgetAlerts: true,
        usageSummaries: false,
      },
      updatedAt: now,
    },
  };
}