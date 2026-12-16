import { getOffering, getRegionLabel } from "./compatibility";
import { getInstanceDisplayName } from "./instance-record";
import type { GpuInstanceRecord, InstanceLifecycleStatus } from "../mock/types";

export interface GpuListingFilters {
  search: string;
  region: string;
  status: string;
  gpuModel: string;
}

export function matchesSearch(record: GpuInstanceRecord, rawSearch: string): boolean {
  const q = rawSearch.trim().toLowerCase();
  if (!q) {
    return true;
  }
  const display = getInstanceDisplayName(record).toLowerCase();
  const technical = record.form.instanceName.toLowerCase();
  const id = record.id.toLowerCase();
  return display.includes(q) || technical.includes(q) || id.includes(q);
}

const PROVISIONED_GPU_STATUSES: InstanceLifecycleStatus[] = [
  "running",
  "starting",
  "restarting",
  "provisioning",
  "stopping",
];

export function isProvisionedGpuInstance(
  status: InstanceLifecycleStatus,
): boolean {
  return PROVISIONED_GPU_STATUSES.includes(status);
}

export function filterGpuInstances(
  instances: GpuInstanceRecord[],
  filters: GpuListingFilters,
): GpuInstanceRecord[] {
  return instances.filter((item) => {
    if (!matchesSearch(item, filters.search)) {
      return false;
    }
    if (filters.region !== "all" && item.form.regionId !== filters.region) {
      return false;
    }
    if (filters.status === "provisioned") {
      if (!isProvisionedGpuInstance(item.status)) {
        return false;
      }
    } else if (filters.status !== "all" && item.status !== filters.status) {
      return false;
    }
    if (filters.gpuModel !== "all" && item.form.gpuOfferingId !== filters.gpuModel) {
      return false;
    }
    return true;
  });
}

export function computeGpuListingStats(instances: GpuInstanceRecord[]) {
  const running = instances.filter((i) => i.status === "running").length;
  const stopped = instances.filter((i) => i.status === "stopped").length;
  const gpus = instances.reduce((sum, i) => sum + (i.form.gpuQuantity || 0), 0);
  return {
    total: instances.length,
    running,
    stopped,
    gpus,
  };
}

export type GpuListingSortKey = "instance" | "gpu" | "region" | "status" | "created";

const STATUS_ORDER: Record<InstanceLifecycleStatus, number> = {
  running: 0,
  starting: 1,
  restarting: 2,
  provisioning: 3,
  stopping: 4,
  stopped: 5,
  failed: 6,
  deleting: 7,
};

export function sortGpuInstances(
  rows: GpuInstanceRecord[],
  key: GpuListingSortKey,
  direction: "asc" | "desc",
): GpuInstanceRecord[] {
  const mult = direction === "asc" ? 1 : -1;
  return [...rows].sort((a, b) => {
    let cmp = 0;
    switch (key) {
      case "instance":
        cmp = getInstanceDisplayName(a).localeCompare(getInstanceDisplayName(b));
        break;
      case "gpu": {
        const oa = getOffering(a.form.gpuOfferingId)?.model ?? "";
        const ob = getOffering(b.form.gpuOfferingId)?.model ?? "";
        cmp = oa.localeCompare(ob) || a.form.gpuQuantity - b.form.gpuQuantity;
        break;
      }
      case "region":
        cmp = getRegionLabel(a.form.regionId).localeCompare(getRegionLabel(b.form.regionId));
        break;
      case "status":
        cmp = (STATUS_ORDER[a.status] ?? 99) - (STATUS_ORDER[b.status] ?? 99);
        break;
      case "created":
        cmp = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
        break;
    }
    return cmp * mult;
  });
}

export function uniqueGpuOfferingIds(instances: GpuInstanceRecord[]): string[] {
  return Array.from(new Set(instances.map((i) => i.form.gpuOfferingId).filter(Boolean)));
}

export function uniqueRegionIds(instances: GpuInstanceRecord[]): string[] {
  return Array.from(new Set(instances.map((i) => i.form.regionId).filter(Boolean)));
}

export function hasActiveFilters(filters: GpuListingFilters): boolean {
  return (
    filters.search.trim().length > 0 ||
    filters.region !== "all" ||
    filters.status !== "all" ||
    filters.gpuModel !== "all"
  );
}