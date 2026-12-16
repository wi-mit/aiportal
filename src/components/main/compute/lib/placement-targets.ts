import { getComputeShape } from "../catalog/compute-shapes";
import type { ComputeInstanceRecord, ComputeLifecycleStatus } from "../mock/types";

export interface PlacementTargetFilter {
  compartmentId?: string;
  /** Instance being created or edited — excluded from targets */
  excludeInstanceId?: string;
  /** Draft instance name — excludes matching target by name */
  excludeInstanceName?: string;
  /** When true, only RUNNING instances (placement eligibility demo default) */
  runningOnly?: boolean;
}

export function formatPlacementLifecycleStatus(status: ComputeLifecycleStatus): string {
  switch (status) {
    case "RUNNING":
      return "Running";
    case "STOPPED":
      return "Stopped";
    case "PROVISIONING":
      return "Provisioning";
    case "STARTING":
      return "Starting";
    case "STOPPING":
      return "Stopping";
    case "RESTARTING":
      return "Restarting";
    case "DELETING":
      return "Deleting";
    case "FAILED":
      return "Failed";
    default:
      return status;
  }
}

export function filterPlacementTargetInstances(
  instances: ComputeInstanceRecord[],
  filter: PlacementTargetFilter,
): ComputeInstanceRecord[] {
  return instances.filter((row) => {
    if (filter.excludeInstanceId && row.id === filter.excludeInstanceId) {
      return false;
    }
    const name = filter.excludeInstanceName?.trim();
    if (name && row.form.instanceName === name) {
      return false;
    }
    if (filter.compartmentId && row.form.compartmentId !== filter.compartmentId) {
      return false;
    }
    if (filter.runningOnly !== false && row.lifecycleStatus !== "RUNNING") {
      return false;
    }
    return true;
  });
}

export function getPlacementTargetRecord(
  instances: ComputeInstanceRecord[],
  targetInstanceId: string,
): ComputeInstanceRecord | undefined {
  return instances.find((i) => i.id === targetInstanceId);
}

export function formatPlacementTargetPrimary(instance: ComputeInstanceRecord): string {
  return instance.form.instanceName;
}

export function formatPlacementTargetSecondary(instance: ComputeInstanceRecord): string {
  const shape = getComputeShape(instance.form.shapeId);
  const shapeLabel = shape?.displayName ?? instance.form.shapeId;
  return `${shapeLabel} · ${formatPlacementLifecycleStatus(instance.lifecycleStatus)}`;
}

export function formatPlacementTargetTertiary(instance: ComputeInstanceRecord): string {
  return instance.id;
}

export function formatPlacementTargetSummary(
  instances: ComputeInstanceRecord[],
  targetInstanceId: string,
): string {
  const row = getPlacementTargetRecord(instances, targetInstanceId);
  if (!row) {
    return targetInstanceId;
  }
  return `${formatPlacementTargetPrimary(row)} (${formatPlacementTargetSecondary(row)})`;
}