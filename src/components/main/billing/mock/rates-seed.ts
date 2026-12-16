import { usdToMinor } from "../lib/money";
import type { BillingRate } from "./types";

const EFFECTIVE_FROM = "2026-01-01T00:00:00.000Z";
const REGION = "aiportal-dso-dubai";

function rate(
  partial: Omit<BillingRate, "currency" | "regionId" | "effectiveFrom" | "updatedAt">,
): BillingRate {
  const now = new Date().toISOString();
  return {
    currency: "AED",
    regionId: REGION,
    effectiveFrom: EFFECTIVE_FROM,
    updatedAt: now,
    ...partial,
  };
}

export const PORTAL_RATE_IDS = [
  "rate-gpu-compute",
  "rate-notebook-compute",
  "rate-model-replica",
  "rate-agentic-harness",
  "rate-managed-ai",
] as const;

export const RATE_METER_KEYS = [
  "gpuCompute",
  "notebookCompute",
  "deploymentReplica",
  "agenticHarnessTokens",
  "managedAiRequest",
] as const;

export type RateMeterKey = (typeof RATE_METER_KEYS)[number];

/** Unit prices for sidebar product areas only (GPU, Model, Harness, Notebook, Managed AI). */
export const RATE_CATALOG_SEED: BillingRate[] = [
  rate({
    id: "rate-gpu-compute",
    serviceType: "gpu-instances",
    meterKey: "gpuCompute",
    unit: "GPU-hours",
    rateBasis: "per GPU-hour",
    unitRateMinor: usdToMinor(0),
    chargeType: "compute",
    status: "active",
  }),
  rate({
    id: "rate-model-replica",
    serviceType: "model-deployments",
    meterKey: "deploymentReplica",
    unit: "replica-hours",
    rateBasis: "per replica-hour",
    unitRateMinor: usdToMinor(0),
    chargeType: "compute",
    status: "active",
  }),
  rate({
    id: "rate-agentic-harness",
    serviceType: "model-deployments",
    meterKey: "agenticHarnessTokens",
    unit: "tokens",
    rateBasis: "per 1M tokens",
    unitRateMinor: usdToMinor(0),
    chargeType: "inference",
    status: "active",
  }),
  rate({
    id: "rate-notebook-compute",
    serviceType: "notebooks",
    meterKey: "notebookCompute",
    unit: "compute-hours",
    rateBasis: "per compute-hour",
    unitRateMinor: usdToMinor(0),
    chargeType: "compute",
    status: "active",
  }),
  rate({
    id: "rate-managed-ai",
    serviceType: "hosted-ai",
    meterKey: "managedAiRequest",
    unit: "requests",
    rateBasis: "per request",
    unitRateMinor: usdToMinor(0),
    chargeType: "inference",
    status: "active",
  }),
];

const portalIdSet = new Set<string>(PORTAL_RATE_IDS);

export function isPortalRateId(id: string): boolean {
  return portalIdSet.has(id);
}

export function mergeRatesWithSeed(
  existing: BillingRate[] | undefined,
): BillingRate[] {
  const merged = new Map(RATE_CATALOG_SEED.map((r) => [r.id, { ...r }]));
  for (const row of existing ?? []) {
    if (isPortalRateId(row.id)) {
      merged.set(row.id, { ...row });
    }
  }
  return RATE_CATALOG_SEED.map((seed) => merged.get(seed.id) ?? { ...seed });
}