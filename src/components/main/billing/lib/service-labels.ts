import type { BillingRate, BillingServiceType } from "../mock/types";
import type { UsageRecord } from "../mock/types";
import { isPortalRateId } from "../mock/rates-seed";

/** Sidebar product areas shown on Cost & Usage (not generic cloud meters). */
export type PortalBillingService =
  | "gpu-as-service"
  | "model-service"
  | "agentic-harness"
  | "notebooks"
  | "managed-ai";

export const PORTAL_BILLING_SERVICES: PortalBillingService[] = [
  "gpu-as-service",
  "model-service",
  "agentic-harness",
  "notebooks",
  "managed-ai",
];

export const PORTAL_BILLING_SERVICE_ORDER: Record<PortalBillingService, number> = {
  "gpu-as-service": 0,
  "model-service": 1,
  "agentic-harness": 2,
  notebooks: 3,
  "managed-ai": 4,
};

export function portalServiceKeyFromUsage(record: UsageRecord): PortalBillingService {
  if (record.serviceType === "hosted-ai") {
    return "managed-ai";
  }
  if (record.serviceType === "notebooks") {
    return "notebooks";
  }
  if (record.serviceType === "gpu-instances") {
    return "gpu-as-service";
  }
  if (
    record.resourceType === "harness" ||
    record.resourceId.startsWith("har-dep-")
  ) {
    return "agentic-harness";
  }
  if (record.serviceType === "model-deployments") {
    return "model-service";
  }
  return "gpu-as-service";
}

export function isPortalBillingUsage(record: UsageRecord): boolean {
  return PORTAL_BILLING_SERVICES.includes(portalServiceKeyFromUsage(record));
}

export function portalServiceKeyFromRate(rate: BillingRate): PortalBillingService {
  if (rate.meterKey === "agenticHarnessTokens") {
    return "agentic-harness";
  }
  if (rate.serviceType === "hosted-ai") {
    return "managed-ai";
  }
  if (rate.serviceType === "notebooks") {
    return "notebooks";
  }
  if (rate.serviceType === "gpu-instances") {
    return "gpu-as-service";
  }
  if (rate.serviceType === "model-deployments") {
    return "model-service";
  }
  return "gpu-as-service";
}

export function isPortalBillingRate(rate: BillingRate): boolean {
  return isPortalRateId(rate.id);
}

export function portalServiceMessageKey(
  key: PortalBillingService,
): "gpuAsService" | "modelService" | "agenticHarness" | "notebooks" | "managedAi" {
  const map = {
    "gpu-as-service": "gpuAsService",
    "model-service": "modelService",
    "agentic-harness": "agenticHarness",
    notebooks: "notebooks",
    "managed-ai": "managedAi",
  } as const;
  return map[key];
}

/** Internal rate-card / storage meter labels (not used on Cost & Usage service filter). */
export const SERVICE_LABELS: Record<BillingServiceType, string> = {
  "gpu-instances": "GPU Instances",
  notebooks: "Notebooks",
  "hosted-ai": "Hosted AI Models",
  "model-deployments": "Dedicated Model Deployments",
  "block-storage": "Block Storage",
  snapshots: "Snapshots",
  "object-storage": "Object Storage",
  networking: "Networking",
};

export const PORTAL_RATE_PRESETS: Record<
  PortalBillingService,
  {
    serviceType: BillingServiceType;
    meterKey: string;
    unit: string;
    rateBasis: string;
    chargeType: "compute" | "inference";
  }
> = {
  "gpu-as-service": {
    serviceType: "gpu-instances",
    meterKey: "gpuCompute",
    unit: "GPU-hours",
    rateBasis: "per GPU-hour",
    chargeType: "compute",
  },
  "model-service": {
    serviceType: "model-deployments",
    meterKey: "deploymentReplica",
    unit: "replica-hours",
    rateBasis: "per replica-hour",
    chargeType: "compute",
  },
  "agentic-harness": {
    serviceType: "model-deployments",
    meterKey: "agenticHarnessTokens",
    unit: "tokens",
    rateBasis: "per 1M tokens",
    chargeType: "inference",
  },
  notebooks: {
    serviceType: "notebooks",
    meterKey: "notebookCompute",
    unit: "compute-hours",
    rateBasis: "per compute-hour",
    chargeType: "compute",
  },
  "managed-ai": {
    serviceType: "hosted-ai",
    meterKey: "managedAiRequest",
    unit: "requests",
    rateBasis: "per request",
    chargeType: "inference",
  },
};

export const ALL_SERVICES: BillingServiceType[] = [
  "gpu-instances",
  "notebooks",
  "hosted-ai",
  "model-deployments",
  "block-storage",
  "snapshots",
  "object-storage",
  "networking",
];