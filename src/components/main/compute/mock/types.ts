import type { ComputeInstanceFormValues } from "../lib/schema";

export type ComputeLifecycleStatus =
  | "PROVISIONING"
  | "RUNNING"
  | "STOPPED"
  | "STOPPING"
  | "STARTING"
  | "RESTARTING"
  | "DELETING"
  | "FAILED";

export type ComputeCapacityType =
  | "ON_DEMAND"
  | "PREEMPTIBLE"
  | "CAPACITY_RESERVATION"
  | "AFFINITY";

export type PlacementRelationType = "AFFINITY" | "ANTI_AFFINITY";

export interface PlacementPreference {
  id: string;
  priority: number;
  relationType: PlacementRelationType;
  targetInstanceId: string;
}

export interface NfsMountRecord {
  fileShareId: string;
  guestMountPoint: string;
  accessMode: "read_write" | "read_only";
}

export interface ComputeTag {
  namespace?: string;
  key: string;
  value: string;
}

export interface ComputePendingApproval {
  requestId: string;
  action: "stop" | "delete";
}

export interface ComputeTelemetrySnapshot {
  gpuUtilPct: number;
  gpuMemUsedGb: number;
  cpuUtilPct: number;
  ramUsedGb: number;
  updatedAt: string;
  seed: number;
}

export interface ComputeActivityEvent {
  id: string;
  timestamp: string;
  type: string;
  summary: string;
  detail?: string;
  initiator?: string;
}

export interface ComputeNetworkRuntime {
  vpcId: string;
  subnetId: string;
  subnetOcid?: string;
  vnicName?: string;
  privateIpv4: string;
  publicIpv4?: string;
  nsgIds: string[];
  privateDnsEnabled: boolean;
  fqdn?: string;
}

export interface ComputeBootVolumeRuntime {
  sizeGb: number;
  encryptionLabel: string;
}

export type ComputeProvisioningStageId =
  | "validate"
  | "capacity"
  | "allocate"
  | "networking"
  | "boot_volume"
  | "nfs_mounts"
  | "initialize"
  | "ready";

export const COMPUTE_PROVISIONING_STAGES: ComputeProvisioningStageId[] = [
  "validate",
  "capacity",
  "allocate",
  "networking",
  "boot_volume",
  "nfs_mounts",
  "initialize",
  "ready",
];

export interface ComputeProvisioningState {
  stageIndex: number;
  failed: boolean;
  startedAt?: string;
  completedAt?: string;
  failureMessage?: string;
  /** Mock simulation: per-stage delay (ms). */
  stageMs?: number;
  /** Launch dialog: standard (~30s) vs vip extended (~2m) demo. */
  demoPace?: "standard" | "fast" | "vip";
}

export interface ComputeInstanceRecord {
  id: string;
  organizationId: string;
  form: ComputeInstanceFormValues;
  lifecycleStatus: ComputeLifecycleStatus;
  network: ComputeNetworkRuntime;
  bootVolume: ComputeBootVolumeRuntime;
  nfsMounts: NfsMountRecord[];
  placementPreferences: PlacementPreference[];
  tags: ComputeTag[];
  activity: ComputeActivityEvent[];
  telemetry?: ComputeTelemetrySnapshot;
  pendingApproval?: ComputePendingApproval;
  provisioning?: ComputeProvisioningState;
  createdAt: string;
  updatedAt: string;
  sourceConfigurationId?: string;
}

export interface ComputeInstanceConfiguration {
  id: string;
  organizationId: string;
  name: string;
  description?: string;
  compartmentId: string;
  savedForm: Omit<ComputeInstanceFormValues, "instanceName"> & {
    templateInstanceNameHint?: string;
  };
  revision: number;
  createdAt: string;
  updatedAt: string;
}

export interface ComputeCapacityReservationMock {
  id: string;
  name: string;
  compartmentId: string;
  shapeId: string;
  available: number;
}

export interface ComputeNfsFileShareMock {
  id: string;
  name: string;
  exportPath: string;
  serverHost: string;
  regionId: string;
  networkId: string;
  compartmentId?: string;
  description?: string;
  interconnectLabel?: string;
  demoCatalog: boolean;
}

export interface ComputeFaultDomainOption {
  id: string;
  label: string;
}