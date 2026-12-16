import type { GpuInstanceFormSchema } from "./schema";
import { estimateInstanceCost } from "./pricing";
import { getOffering } from "./compatibility";
import { STORAGE_TYPES } from "../mock/catalog";
import { resolvePublicIpMode } from "./network-configuration";

const MONTHLY_HOURS = 730;

export interface PricingLineItem {
  id: string;
  label: string;
  configuration: string;
  rateLabel: string;
  estimatedHourly?: number | null;
  estimatedMonthly?: number | null;
  known: boolean;
}

export interface GpuPricingEstimate {
  lineItems: PricingLineItem[];
  computeHourly: number | null;
  storageHourly: number | null;
  networkHourly: number | null;
  estimatedHourlyTotal: number | null;
  estimatedMonthlyTotal: number | null;
  currency: string;
  complete: boolean;
  assumptions: string[];
}

function formatConfig(parts: (string | undefined | null)[]) {
  return parts.filter(Boolean).join(" · ") || "—";
}

export function buildGpuPricingEstimate(form: GpuInstanceFormSchema): GpuPricingEstimate {
  const breakdown = estimateInstanceCost(form);
  const offering = getOffering(form.gpuOfferingId);
  const profile = offering?.supportedComputeProfiles.find(
    (p) => p.id === form.computeProfileId,
  );
  const bootType = STORAGE_TYPES.find((s) => s.id === form.bootDiskTypeId)?.label;
  const publicMode = resolvePublicIpMode(form);

  const lineItems: PricingLineItem[] = [];

  lineItems.push({
    id: "gpu",
    label: "GPU compute",
    configuration: formatConfig([
      offering?.name,
      form.gpuOfferingId ? `${form.gpuQuantity} GPU` : undefined,
      form.allocationType,
    ]),
    rateLabel:
      breakdown.gpuHourly != null
        ? new Intl.NumberFormat("en", {
            style: "currency",
            currency: breakdown.currency,
            minimumFractionDigits: 2,
          }).format(breakdown.gpuHourly) + " / hour"
        : "Unavailable",
    estimatedHourly: breakdown.gpuHourly,
    estimatedMonthly:
      breakdown.gpuHourly != null ? breakdown.gpuHourly * MONTHLY_HOURS : null,
    known: breakdown.gpuHourly != null,
  });

  if (profile?.additionalHourlyPrice != null) {
    lineItems.push({
      id: "compute-addon",
      label: "CPU & RAM add-on",
      configuration: profile.name,
      rateLabel:
        breakdown.computeHourly != null
          ? new Intl.NumberFormat("en", {
              style: "currency",
              currency: breakdown.currency,
              minimumFractionDigits: 2,
            }).format(breakdown.computeHourly) + " / hour"
          : "Unavailable",
      estimatedHourly: breakdown.computeHourly,
      estimatedMonthly:
        breakdown.computeHourly != null
          ? breakdown.computeHourly * MONTHLY_HOURS
          : null,
      known: breakdown.computeHourly != null,
    });
  }

  lineItems.push({
    id: "storage",
    label: "Storage",
    configuration: formatConfig([
      form.bootDiskSizeGb ? `${form.bootDiskSizeGb} GB boot` : undefined,
      bootType,
      form.additionalVolumes.length
        ? `+${form.additionalVolumes.length} volume(s)`
        : undefined,
    ]),
    rateLabel:
      breakdown.storageHourly != null
        ? new Intl.NumberFormat("en", {
            style: "currency",
            currency: breakdown.currency,
            minimumFractionDigits: 2,
          }).format(breakdown.storageHourly) + " / hour"
        : "Unavailable",
    estimatedHourly: breakdown.storageHourly,
    estimatedMonthly:
      breakdown.storageHourly != null
        ? breakdown.storageHourly * MONTHLY_HOURS
        : null,
    known: breakdown.storageHourly != null,
  });

  if (publicMode !== "NONE") {
    lineItems.push({
      id: "network",
      label: "Public IP",
      configuration:
        publicMode === "RESERVED" ? "Reserved static IP" : "Dynamic public IP",
      rateLabel:
        breakdown.networkHourly != null
          ? new Intl.NumberFormat("en", {
              style: "currency",
              currency: breakdown.currency,
              minimumFractionDigits: 2,
            }).format(breakdown.networkHourly) + " / hour"
          : "Unavailable",
      estimatedHourly: breakdown.networkHourly,
      estimatedMonthly:
        breakdown.networkHourly != null
          ? breakdown.networkHourly * MONTHLY_HOURS
          : null,
      known: breakdown.networkHourly != null,
    });
  }

  const computeHourly =
    breakdown.gpuHourly != null
      ? (breakdown.gpuHourly ?? 0) + (breakdown.computeHourly ?? 0)
      : null;

  const complete =
    !breakdown.pricingIncomplete &&
    breakdown.gpuHourly != null &&
    breakdown.storageHourly != null;

  return {
    lineItems,
    computeHourly,
    storageHourly: breakdown.storageHourly,
    networkHourly: breakdown.networkHourly,
    estimatedHourlyTotal: breakdown.totalHourly,
    estimatedMonthlyTotal: breakdown.totalMonthly,
    currency: breakdown.currency,
    complete,
    assumptions: [
      "Monthly estimate assumes 730 hours of applicable compute usage where hourly rates apply.",
      "Storage rates reflect provisioned capacity; actual usage may vary.",
      "Data transfer charges are not included unless stated.",
    ],
  };
}