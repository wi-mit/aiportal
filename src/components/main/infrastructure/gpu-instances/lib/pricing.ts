import type { GpuInstanceFormSchema } from "./schema";
import { getOffering } from "./compatibility";
import { estimateNetworkHourly } from "./network-configuration";
import { estimateStorageHourly } from "./storage-configuration";

export interface EstimatedCostBreakdown {
  gpuHourly: number | null;
  computeHourly: number | null;
  storageHourly: number | null;
  networkHourly: number | null;
  totalHourly: number | null;
  totalMonthly: number | null;
  currency: string;
  isDemo: true;
  pricingIncomplete: boolean;
}

const MONTHLY_HOURS = 730;

export function estimateInstanceCost(form: GpuInstanceFormSchema): EstimatedCostBreakdown {
  const offering = getOffering(form.gpuOfferingId);
  const profile = offering?.supportedComputeProfiles.find(
    (p) => p.id === form.computeProfileId,
  );
  const currency = offering?.currency ?? "AED";

  const pricingIncomplete = !form.gpuOfferingId || !form.computeProfileId;

  const factor =
    form.allocationType === "PREEMPTIBLE"
      ? (offering?.preemptiblePriceFactor ?? 0.65)
      : 1;

  const gpuUnit =
    offering?.demoHourlyPrice != null
      ? offering.demoHourlyPrice * factor * Math.max(1, form.gpuQuantity || 1)
      : null;

  const computeHourly =
    profile?.additionalHourlyPrice != null && form.computeProfileId
      ? profile.additionalHourlyPrice
      : form.computeProfileId
        ? 0
        : null;

  const gpuHourly =
    gpuUnit != null && form.gpuOfferingId ? gpuUnit : null;

  const storageHourly = estimateStorageHourly(form);

  const networkHourly = estimateNetworkHourly(form);

  const billableParts = [gpuHourly, computeHourly].filter(
    (v): v is number => v != null,
  );
  const storageParts =
    storageHourly != null ? [storageHourly] : [];

  const networkPart = networkHourly ?? 0;
  const totalHourly =
    !pricingIncomplete && billableParts.length > 0
      ? billableParts.reduce((a, b) => a + b, 0) +
        storageParts.reduce((a, b) => a + b, 0) +
        networkPart
      : billableParts.length > 0
        ? billableParts.reduce((a, b) => a + b, 0)
        : null;

  const totalMonthly = totalHourly != null ? totalHourly * MONTHLY_HOURS : null;

  return {
    gpuHourly,
    computeHourly,
    storageHourly,
    networkHourly,
    totalHourly,
    totalMonthly,
    currency,
    isDemo: true,
    pricingIncomplete,
  };
}