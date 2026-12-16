import { STORAGE_TYPES } from "@/components/main/infrastructure/gpu-instances/mock/catalog";
import { formatDemoZeroMonthlyEstimate } from "@/lib/demo-pricing";

/** Demo monthly estimate from catalog hourly-per-GB when present. */
export function estimateVolumeMonthlyUsd(
  storageTypeId: string,
  sizeGb: number,
): number | null {
  const type = STORAGE_TYPES.find((t) => t.id === storageTypeId);
  if (!type?.demoHourlyPerGb) {
    return null;
  }
  const hoursPerMonth = 730;
  return Math.round(type.demoHourlyPerGb * sizeGb * hoursPerMonth * 100) / 100;
}

export function formatMonthlyEstimate(storageTypeId: string, sizeGb: number): string {
  const usd = estimateVolumeMonthlyUsd(storageTypeId, sizeGb);
  if (usd == null) {
    return "";
  }
  return formatDemoZeroMonthlyEstimate();
}