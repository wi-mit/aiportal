import { getComputeShape } from "../catalog/compute-shapes";
import { buildComputeInstanceFromForm } from "../lib/instance-record";
import {
  createComputeTelemetrySnapshot,
  estimateGpuVramTotalGb,
} from "../lib/instance-telemetry";
import { buildDefaultComputeFormValues } from "../lib/schema";
import type { ComputeInstanceRecord, ComputeLifecycleStatus } from "./types";

import { DEMO_COMPARTMENT_ID } from "@/lib/demo-tenancy";

const base = buildDefaultComputeFormValues(DEMO_COMPARTMENT_ID);

function seedRow(
  id: string,
  patch: Partial<typeof base> & { instanceName: string; shapeId: string },
  lifecycleStatus: ComputeLifecycleStatus,
  privateIp: string,
  createdAt: string,
): ComputeInstanceRecord {
  const form = {
    ...base,
    vpcId: "production-vpc",
    subnetId: "prod-private-a",
    sshKeyMode: "existing" as const,
    sshKeyId: "ops-laptop",
    nfsMounts: [
      {
        fileShareId: "fs-training-data",
        guestMountPoint: "/mnt/training-data",
        accessMode: "read_write" as const,
      },
    ],
    ...patch,
  };
  const record = buildComputeInstanceFromForm(id, form, { privateIp });
  record.lifecycleStatus = lifecycleStatus;
  record.provisioning = undefined;
  if (lifecycleStatus === "RUNNING") {
    const shape = getComputeShape(record.form.shapeId);
    const vram = estimateGpuVramTotalGb(shape);
    const ram = shape?.memoryGB ?? 64;
    record.telemetry = createComputeTelemetrySnapshot(id, vram, ram);
  }
  record.network.publicIpv4 = undefined;
  record.createdAt = createdAt;
  record.updatedAt = createdAt;
  return record;
}

/** Seed catalog for placement targets — illustrative compartment inventory. */
export const SEED_COMPUTE_INSTANCES: ComputeInstanceRecord[] = [
  seedRow(
    "cmp-inst-gitex-01",
    { instanceName: "gpu-training-01", shapeId: "VM.H200.2gpu", capacityType: "ON_DEMAND" },
    "RUNNING",
    "10.24.1.11",
    "2026-03-01T10:00:00.000Z",
  ),
  seedRow(
    "cmp-inst-gitex-02",
    { instanceName: "gpu-training-02", shapeId: "VM.H200.1gpu", capacityType: "ON_DEMAND" },
    "RUNNING",
    "10.24.1.12",
    "2026-03-02T10:00:00.000Z",
  ),
  seedRow(
    "cmp-inst-gitex-03",
    { instanceName: "inference-worker-01", shapeId: "VM.H200.4gpu", capacityType: "ON_DEMAND" },
    "RUNNING",
    "10.24.1.13",
    "2026-03-03T10:00:00.000Z",
  ),
  seedRow(
    "cmp-inst-gitex-04",
    { instanceName: "gpu-batch-01", shapeId: "VM.H200.2gpu", capacityType: "PREEMPTIBLE" },
    "STOPPED",
    "10.24.1.14",
    "2026-03-04T10:00:00.000Z",
  ),
  seedRow(
    "cmp-inst-gitex-05",
    { instanceName: "rtx-render-node-01", shapeId: "VM.RTX6000PRO.2gpu", capacityType: "ON_DEMAND" },
    "RUNNING",
    "10.24.1.15",
    "2026-03-05T10:00:00.000Z",
  ),
];