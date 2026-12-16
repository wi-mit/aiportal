import { getComputeShape } from "../catalog/compute-shapes";
import type { ComputeCapacityType, ComputeInstanceRecord } from "../mock/types";

export interface ComputeListingFilters {
  search: string;
  status: string;
  shapeType: string;
  gpuModel: string;
  compartmentId: string;
  capacityType: string;
}

export type ComputeListingSortKey = "name" | "created" | "status";

export function computeComputeListingStats(instances: ComputeInstanceRecord[]) {
  let running = 0;
  let stopped = 0;
  let gpus = 0;
  for (const row of instances) {
    if (row.lifecycleStatus === "RUNNING") {
      running += 1;
    }
    if (row.lifecycleStatus === "STOPPED") {
      stopped += 1;
    }
    const shape = getComputeShape(row.form.shapeId);
    if (shape && row.lifecycleStatus !== "DELETING") {
      gpus += shape.gpuQuantity;
    }
  }
  return {
    total: instances.length,
    running,
    stopped,
    allocatedGpus: gpus,
  };
}

export function filterComputeInstances(
  instances: ComputeInstanceRecord[],
  filters: ComputeListingFilters,
) {
  const q = filters.search.trim().toLowerCase();
  return instances.filter((row) => {
    if (q) {
      const hay = `${row.form.instanceName} ${row.id}`.toLowerCase();
      if (!hay.includes(q)) {
        return false;
      }
    }
    if (filters.status !== "all" && row.lifecycleStatus !== filters.status) {
      return false;
    }
    const shape = getComputeShape(row.form.shapeId);
    if (filters.shapeType !== "all" && shape) {
      const type =
        shape.resourceType === "bare_metal" ? "bare_metal" : "virtual_machine";
      if (type !== filters.shapeType) {
        return false;
      }
    }
    if (filters.gpuModel !== "all" && shape) {
      const modelKey =
        shape.gpuModel === "NVIDIA H200" ? "h200" : "rtx6000pro";
      if (modelKey !== filters.gpuModel) {
        return false;
      }
    }
    if (
      filters.compartmentId !== "all" &&
      row.form.compartmentId !== filters.compartmentId
    ) {
      return false;
    }
    if (
      filters.capacityType !== "all" &&
      row.form.capacityType !== (filters.capacityType as ComputeCapacityType)
    ) {
      return false;
    }
    return true;
  });
}

export function sortComputeInstances(
  rows: ComputeInstanceRecord[],
  key: ComputeListingSortKey,
  dir: "asc" | "desc",
) {
  const sorted = [...rows].sort((a, b) => {
    let cmp = 0;
    if (key === "name") {
      cmp = a.form.instanceName.localeCompare(b.form.instanceName);
    } else if (key === "status") {
      cmp = a.lifecycleStatus.localeCompare(b.lifecycleStatus);
    } else {
      cmp = a.createdAt.localeCompare(b.createdAt);
    }
    return dir === "asc" ? cmp : -cmp;
  });
  return sorted;
}

export function hasActiveComputeFilters(filters: ComputeListingFilters) {
  return (
    filters.search.trim() !== "" ||
    filters.status !== "all" ||
    filters.shapeType !== "all" ||
    filters.gpuModel !== "all" ||
    filters.compartmentId !== "all" ||
    filters.capacityType !== "all"
  );
}