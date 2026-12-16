import { getOffering } from "../lib/compatibility";
import { formatVcpuRam } from "../lib/format-instance";
import { getInstanceDisplayName } from "../lib/instance-record";
import type { GpuInstanceRecord } from "../mock/types";
import { format } from "date-fns";

export function formatGpuColumn(record: GpuInstanceRecord): string {
  const offering = getOffering(record.form.gpuOfferingId);
  if (!offering) {
    return "—";
  }
  const qty = record.form.gpuQuantity || 0;
  const gpuLabel = qty === 1 ? "1 GPU" : `${qty} GPUs`;
  return `${offering.name} · ${gpuLabel}`;
}

export function formatGpuVramHint(record: GpuInstanceRecord): string | undefined {
  const offering = getOffering(record.form.gpuOfferingId);
  if (!offering?.vramGb) {
    return undefined;
  }
  return `${offering.vramGb} GB VRAM`;
}

export function formatComputeColumn(record: GpuInstanceRecord): string {
  const { vcpu, ram } = formatVcpuRam(record);
  if (vcpu === "—" || ram === "—") {
    return "—";
  }
  return `${vcpu} vCPU · ${ram}`;
}

export function formatCreatedCell(record: GpuInstanceRecord) {
  const d = new Date(record.createdAt);
  return {
    primary: format(d, "dd MMM yyyy"),
    secondary: format(d, "p"),
  };
}

export function formatInstancePrimary(record: GpuInstanceRecord): string {
  return getInstanceDisplayName(record);
}

export function formatInstanceSecondary(record: GpuInstanceRecord): string {
  const display = getInstanceDisplayName(record);
  if (display !== record.form.instanceName) {
    return record.form.instanceName;
  }
  return record.id;
}

export function formatPrivateIpDisplay(record: GpuInstanceRecord): "pending" | "none" | string {
  if (record.privateIp) {
    return record.privateIp;
  }
  if (record.status === "provisioning") {
    return "pending";
  }
  return "none";
}