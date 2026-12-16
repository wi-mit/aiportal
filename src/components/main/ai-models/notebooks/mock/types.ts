export type NotebookStatus =
  | "provisioning"
  | "starting"
  | "running"
  | "stopping"
  | "stopped"
  | "restarting"
  | "failed"
  | "deleting";

export type WorkspaceReadiness = "unknown" | "preparing" | "ready" | "unavailable";

export type NotebookComputeType = "cpu" | "gpu";

export type NotebookActivityStatus = "info" | "success" | "warning" | "error";

export interface NotebookActivityEvent {
  id: string;
  title: string;
  description: string;
  timestamp: string;
  status: NotebookActivityStatus;
  actor?: string;
}

export interface NotebookProvisioningState {
  stageIndex: number;
  failed: boolean;
  stageMs?: number;
  demoPace?: "standard" | "fast" | "vip";
  completedAt?: string;
  errorMessage?: string;
}

export interface NotebookFormSnapshot {
  technicalName: string;
  displayName?: string;
  description?: string;
  projectId: string;
  workspaceId: string;
  workspaceName: string;
  serviceSkuId: string;
  notebookImageId: string;
  regionId: string;
  environmentId: string;
  computeMode: "preset" | "custom";
  computeType: NotebookComputeType;
  computePlanId: string;
  gpuOfferingId?: string;
  gpuNodeTypeId: string;
  gpuCount: number;
  vcpuCount: number;
  memoryMiB: number;
  environmentVariables: { name: string; value: string }[];
  storageMode: "platform-default" | "custom";
  workspaceStorageGb: number;
  autoStopEnabled: boolean;
  idleTimeoutMinutes: number;
  fqdn?: string;
  servicePort?: number;
  securityGroupId?: string;
  fileShareId?: string;
  sshKeyIds?: string[];
  accessPrincipals?: { kind: "user" | "group" | "role" | "attribute"; id: string; label: string }[];
  tags?: string[];
}

export interface NotebookRecord {
  id: string;
  technicalName: string;
  displayName?: string;
  description?: string;
  organizationId: string;
  projectId: string;
  workspaceId: string;
  workspaceName: string;
  serviceSkuId: string;
  serviceType: string;
  notebookImageId: string;
  regionId: string;
  environmentId: string;
  computeMode: "preset" | "custom";
  computeType: NotebookComputeType;
  computePlanId: string;
  gpuNodeTypeId: string;
  gpuCount: number;
  vcpuCount: number;
  memoryMiB: number;
  environmentVariables: { name: string; value: string }[];
  computeInstanceRef?: string;
  workspaceStorageGb: number;
  storageMode: "platform-default" | "custom";
  storagePolicy: string;
  autoStopEnabled: boolean;
  idleTimeoutMinutes: number;
  status: NotebookStatus;
  workspaceReadiness: WorkspaceReadiness;
  provisioning?: NotebookProvisioningState;
  createdAt: string;
  updatedAt: string;
  activity: NotebookActivityEvent[];
  form: NotebookFormSnapshot;
  pendingApproval?: {
    requestId: string;
    action: "stop" | "delete";
  };
}

export interface NotebookEnvironmentTemplate {
  id: string;
  name: string;
  subtitle: string;
  description: string;
  notebookImageId: string;
  imageVersion?: string;
  pythonVersion: string;
  frameworkVersion?: string;
  cudaVersion?: string;
  jupyterLab: boolean;
  supportedRegions: string[];
  supportedComputePlanIds: string[];
  supportedGpuNodeTypeIds: string[];
}

export interface NotebookGpuNodeType {
  id: string;
  label: string;
  supportedGpuCounts: number[];
  supportedVcpu: number[];
  supportedMemoryMiB: number[];
  supportedEnvironmentIds: string[];
  supportedRegions: string[];
}

export interface NotebookServiceSku {
  id: string;
  label: string;
  serviceType: string;
  organizationIds: string[];
}

export interface NotebookComputePlan {
  id: string;
  name: string;
  isPreset?: boolean;
  computeType: NotebookComputeType;
  gpuNodeTypeId: string;
  gpuModel?: string;
  gpuQuantity?: number;
  vcpu: number;
  ramGb: number;
  memoryMiB: number;
  vramGb?: number;
  supportedRegions: string[];
  supportedEnvironmentIds: string[];
  hourlyComputeUsd?: number;
  summary: string;
}

export interface NotebookStorageOption {
  sizeGb: number;
  retentionPolicy: string;
  hourlyStorageUsd?: number;
  supportedRegions: string[];
}

export interface NotebookOffering {
  id: string;
  environmentId: string;
  enabled: boolean;
  organizationIds?: string[];
}

export const NOTEBOOK_PROVISIONING_STAGES = [
  "validating",
  "allocating_compute",
  "preparing_storage",
  "starting_environment",
  "checking_jupyter",
] as const;

export type NotebookProvisioningStageId = (typeof NOTEBOOK_PROVISIONING_STAGES)[number];

export const IDLE_TIMEOUT_OPTIONS = [30, 60, 120, 240] as const;

/** @deprecated Legacy draft shape — migrated on load */
export interface NotebookDraft {
  name: string;
  projectId: string;
  environmentId: string;
  computeId: string;
  storageGb: number;
}

/** @deprecated Legacy record fields */
export interface LegacyNotebookRecord {
  id: string;
  name: string;
  projectId: string;
  environmentId: string;
  computeId: string;
  storageGb: number;
  status: "running" | "stopped" | "starting" | "failed";
  createdAt: string;
  lastOpenedAt: string;
}