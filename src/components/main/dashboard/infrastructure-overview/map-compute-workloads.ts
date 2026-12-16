import {
  formatGpuConfig,
  getComputeShape,
} from "@/components/main/compute/catalog/compute-shapes";
import { estimateGpuVramTotalGb } from "@/components/main/compute/lib/instance-telemetry";
import type { ComputeInstanceRecord } from "@/components/main/compute/mock/types";
import type { PoolId, WorkloadRow } from "./data";

const INFERENCE_INSTANCE_PATTERN = /inference|render|serving|llm/i;

export function resolveInstanceNodePool(
  record: ComputeInstanceRecord,
): Exclude<PoolId, "all"> {
  return INFERENCE_INSTANCE_PATTERN.test(record.form.instanceName)
    ? "inference"
    : "training";
}

function workloadStatus(
  record: ComputeInstanceRecord,
): WorkloadRow["status"] {
  if (record.lifecycleStatus === "STOPPED") {
    return "stopped";
  }
  const gpuPct = record.telemetry?.gpuUtilPct ?? 0;
  if (gpuPct >= 75) {
    return "highLoad";
  }
  return "running";
}

function formatWorkloadResources(shapeId: string): string {
  const shape = getComputeShape(shapeId);
  if (!shape) {
    return shapeId;
  }
  return `${formatGpuConfig(shape)} | ${shape.totalCpuCores} vCPU`;
}

function workloadLoads(record: ComputeInstanceRecord): {
  computeLoad: number;
  vramLoad: number;
} {
  const tele = record.telemetry;
  if (!tele || record.lifecycleStatus !== "RUNNING") {
    return { computeLoad: 0, vramLoad: 0 };
  }
  const shape = getComputeShape(record.form.shapeId);
  const vramTotal = estimateGpuVramTotalGb(shape);
  const vramLoad =
    vramTotal > 0
      ? Math.min(100, Math.round((tele.gpuMemUsedGb / vramTotal) * 100))
      : tele.gpuUtilPct;
  return {
    computeLoad: Math.min(100, tele.cpuUtilPct),
    vramLoad: Math.min(100, vramLoad),
  };
}

export function mapComputeInstancesToWorkloadRows(
  instances: ComputeInstanceRecord[],
  poolId: PoolId = "all",
): WorkloadRow[] {
  return instances
    .filter(
      (record) =>
        record.lifecycleStatus === "RUNNING" &&
        (poolId === "all" || resolveInstanceNodePool(record) === poolId),
    )
    .map((record) => {
      const { computeLoad, vramLoad } = workloadLoads(record);
      return {
        id: record.id,
        computeInstanceId: record.id,
        status: workloadStatus(record),
        instanceName: record.form.instanceName,
        resources: formatWorkloadResources(record.form.shapeId),
        computeLoad,
        vramLoad,
      };
    });
}