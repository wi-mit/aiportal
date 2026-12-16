import {
  getNotebookComputePlan,
  getStorageOption,
} from "../mock/catalog";
import type { NotebookFormValues } from "./schema";

export interface NotebookPriceEstimate {
  hasPricing: boolean;
  computeHourlyUsd?: number;
  storageHourlyUsd?: number;
  totalHourlyUsd?: number;
  label: string;
}

export function estimateNotebookPrice(values: NotebookFormValues): NotebookPriceEstimate {
  const plan = values.computePlanId
    ? getNotebookComputePlan(values.computePlanId)
    : undefined;
  const storage =
    values.storageMode === "custom" ? getStorageOption(values.workspaceStorageGb) : undefined;
  const computeHourly = plan?.hourlyComputeUsd;
  const storageHourly = storage?.hourlyStorageUsd;
  if (computeHourly == null && storageHourly == null) {
    return {
      hasPricing: false,
      label: "pricing_unavailable",
    };
  }
  const total = (computeHourly ?? 0) + (storageHourly ?? 0);
  return {
    hasPricing: true,
    computeHourlyUsd: computeHourly,
    storageHourlyUsd: storageHourly,
    totalHourlyUsd: total,
    label: "hourly",
  };
}