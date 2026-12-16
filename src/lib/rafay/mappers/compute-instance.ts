import { getComputeShape } from "@/components/main/compute/catalog/compute-shapes";
import {
  createComputeTelemetrySnapshot,
  estimateGpuVramTotalGb,
} from "@/components/main/compute/lib/instance-telemetry";
import type {
  ComputeInstanceRecord,
  ComputeLifecycleStatus,
} from "@/components/main/compute/mock/types";
import type { RafayCluster } from "../types";

function mapClusterStatus(cluster: RafayCluster): ComputeLifecycleStatus {
  const raw = `${cluster.status ?? ""} ${cluster.provision_status ?? ""} ${cluster.reason ?? ""}`.toUpperCase();
  if (raw.includes("FAIL") || raw.includes("ERROR")) return "FAILED";
  if (
    raw.includes("PROVISION") ||
    raw.includes("PENDING") ||
    raw.includes("INIT") ||
    raw.includes("NOT_READY")
  ) {
    return "PROVISIONING";
  }
  if (raw.includes("STOP") || raw.includes("PAUSE") || raw.includes("INACTIVE") || raw.includes("DOWN")) {
    return "STOPPED";
  }
  return "RUNNING";
}

/** Legacy Rafay names use `dutech` / `dtech` prefixes (not `defitech`). */
export function normalizeRafayInstanceDisplayName(name: string): string {
  const withDutech = name.replace(/dutech/gi, "aiportal");
  return withDutech.replace(/^(dtech)/i, "aiportal");
}

/**
 * Maps a Rafay cluster record into the ComputeInstanceRecord shape used by the
 * GPU Instance listing and details screens.
 */
export function mapRafayClusterToComputeInstance(
  cluster: RafayCluster,
  projectId: string,
  projectName?: string,
): ComputeInstanceRecord {
  const createdAt = cluster.created_at || new Date().toISOString();
  const updatedAt = cluster.modified_at || createdAt;
  const instanceId = `rafay-${cluster.id}`;
  const lifecycleStatus = mapClusterStatus(cluster);
  const firstNode = cluster.nodes?.[0];
  const privateIpv4 = firstNode?.private_ip || "—";
  const publicIpv4 = firstNode?.public_ip;
  const shapeId = cluster.gpu_enabled ? "VM.H200.2gpu" : "VM.RTX6000PRO.1gpu";
  const resolvedProjectName =
    cluster.cluster?.metadata?.labels?.["rafay.dev/projectName"] || projectName || projectId;

  const tags = [
    { key: "source", value: "rafay" },
    { key: "rafay_project_id", value: projectId },
    { key: "rafay_cluster_id", value: cluster.id },
    ...(cluster.cluster_type ? [{ key: "cluster_type", value: cluster.cluster_type }] : []),
  ];

  const shape = getComputeShape(shapeId);
  const vramGb = estimateGpuVramTotalGb(shape);
  const ramGb = shape?.memoryGB ?? 64;

  return {
    id: instanceId,
    organizationId: "org-rafay",
    createdAt,
    updatedAt,
    lifecycleStatus,
    form: {
      instanceName: normalizeRafayInstanceDisplayName(cluster.name),
      compartmentId: resolvedProjectName,
      availabilityDomain: "AD-1",
      faultDomain: "FD-1",
      capacityType: "ON_DEMAND",
      shapeId,
      imageId: "ubuntu-24-04-gpu",
      vpcId: "vcn-rafay-default",
      subnetId: "subnet-rafay-private",
      assignPublicIpv4: Boolean(publicIpv4),
      privateDnsEnabled: true,
      bootVolumeSizeGb: 200,
      bootVolumeEncryption: "MANAGED",
      sshKeyMode: "GENERATE",
      sshPublicKey: "",
      nsgIds: [],
      tags,
    } as unknown as ComputeInstanceRecord["form"],
    network: {
      vpcId: "vcn-rafay-default",
      subnetId: "subnet-rafay-private",
      privateIpv4,
      publicIpv4,
      nsgIds: [],
      privateDnsEnabled: true,
      fqdn: cluster.cname,
    },
    bootVolume: {
      sizeGb: 200,
      encryptionLabel: "Platform-managed key",
    },
    nfsMounts: [],
    placementPreferences: [],
    tags,
    telemetry: createComputeTelemetrySnapshot(instanceId, vramGb, ramGb),
    activity: [
      {
        id: `act-rafay-${cluster.id}`,
        timestamp: createdAt,
        type: "sync",
        summary: cluster.reason
          ? `${cluster.reason} (Rafay project ${resolvedProjectName})`
          : `Synced from Rafay project ${resolvedProjectName}`,
      },
    ],
  };
}
