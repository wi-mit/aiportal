import type { BillingServiceType } from "../mock/types";
import type { PortalBillingService } from "./service-labels";

/** Resolve console detail URL from a usage row ID (portal menu targets only). */
export function usageResourceDetailHref(resourceId: string): string | null {
  if (resourceId.startsWith("har-dep-")) {
    return `/ai-models/agentic-harness/${resourceId}`;
  }
  if (resourceId.startsWith("mdl-dep-")) {
    return `/ai-models/deployments/${resourceId}`;
  }
  if (resourceId.startsWith("nb-")) {
    return `/ai-models/notebooks/${resourceId}`;
  }
  if (resourceId.startsWith("cmp-inst-")) {
    return `/compute/instances/${resourceId}`;
  }
  if (resourceId.startsWith("gpu-inst-")) {
    return `/infrastructure/gpu-instances/${resourceId}`;
  }
  if (resourceId === "llm-auditor" || resourceId.startsWith("managed-")) {
    return `/ai-models/managed-ai/workloads/${resourceId}`;
  }
  return null;
}

export function resourceDetailHref(
  service: BillingServiceType,
  resourceId: string,
): string | null {
  switch (service) {
    case "gpu-instances":
      if (resourceId.startsWith("cmp-inst-")) {
        return `/compute/instances/${resourceId}`;
      }
      if (resourceId.startsWith("inst-")) {
        return `/infrastructure/gpu-instances/${resourceId.replace("inst-", "")}`;
      }
      return `/infrastructure/gpu-instances/${resourceId}`;
    case "block-storage":
      return `/infrastructure/storage/volumes/${resourceId}`;
    case "object-storage":
      return `/infrastructure/storage/object-storage/${resourceId}`;
    case "notebooks":
      return `/ai-models/notebooks/${resourceId}`;
    case "model-deployments":
      if (resourceId.startsWith("har-dep-")) {
        return `/ai-models/agentic-harness/${resourceId}`;
      }
      return `/ai-models/deployments/${resourceId}`;
    default:
      return null;
  }
}

export function costUsageHref(params: {
  service?: PortalBillingService;
  resourceId?: string;
}): string {
  const search = new URLSearchParams();
  if (params.service) {
    search.set("service", params.service);
  }
  if (params.resourceId) {
    search.set("resourceId", params.resourceId);
  }
  const q = search.toString();
  return q ? `/billing/cost-usage?${q}` : "/billing/cost-usage";
}