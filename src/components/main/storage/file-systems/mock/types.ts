import type { ResourcePendingApproval } from "@/lib/approval-requests/types";

export type StorageSourceProvider = "aiportal" | "national_hypercloud";

export type FileSystemLifecycleStatus =
  | "PROVISIONING"
  | "ACTIVE"
  | "UPDATING"
  | "DELETING"
  | "FAILED"
  | "REGISTERED";

export type ResourceLockMode = "none" | "delete" | "full";

export interface FileSystemTag {
  namespace?: string;
  key: string;
  value: string;
}

export interface SnapshotPolicyRef {
  id: string;
  name: string;
  compartmentId: string;
}

export type MountTargetMode = "existing" | "new";

export interface FileSystemExportRecord {
  id: string;
  fileSystemId: string;
  mountTargetId: string;
  exportPath: string;
  secureExportOptions: boolean;
  useLdapForGroupList: boolean;
  status: "ACTIVE" | "PROVISIONING" | "FAILED";
}

export interface MountTargetRecord {
  id: string;
  name: string;
  organizationId: string;
  compartmentId: string;
  regionId: string;
  vcnId: string;
  subnetId: string;
  nsgIds: string[];
  useNsg: boolean;
  privateIpv4?: string;
  hostname?: string;
  fqdn?: string;
  tags: FileSystemTag[];
  resourceLock: ResourceLockMode;
  lifecycleStatus: FileSystemLifecycleStatus;
  createdAt: string;
}

export interface FileSystemRecord {
  id: string;
  name: string;
  organizationId: string;
  compartmentId: string;
  sourceProvider: StorageSourceProvider;
  externalReference?: string;
  regionId: string;
  lifecycleStatus: FileSystemLifecycleStatus;
  encryptionPolicyLabel: string;
  snapshotPolicyEnabled: boolean;
  snapshotPolicyId?: string;
  resourceLock: ResourceLockMode;
  tags: FileSystemTag[];
  exportIds: string[];
  primaryMountTargetId?: string;
  nfsEndpoint?: string;
  connectionType: "direct" | "cross_connect";
  utilizationLabel?: string;
  provisioning?: FileSystemProvisioningState;
  activity: FileSystemActivityEvent[];
  createdAt: string;
  updatedAt: string;
  pendingApproval?: ResourcePendingApproval;
}

export type FileSystemProvisioningStageId =
  | "validate"
  | "prepare"
  | "mount_target"
  | "export"
  | "check"
  | "ready";

export const FILE_SYSTEM_PROVISIONING_STAGES: FileSystemProvisioningStageId[] = [
  "validate",
  "prepare",
  "mount_target",
  "export",
  "check",
  "ready",
];

export interface FileSystemProvisioningState {
  stageIndex: number;
  failed: boolean;
  startedAt: string;
  completedAt?: string;
  failureMessage?: string;
  stageMs?: number;
  demoPace?: "standard" | "fast" | "vip";
}

export interface FileSystemActivityEvent {
  id: string;
  timestamp: string;
  summary: string;
  detail?: string;
}

export interface FileSystemInstancePickerRow {
  fileSystemId: string;
  exportId: string;
  name: string;
  sourceProvider: StorageSourceProvider;
  exportPath: string;
  mountTargetId: string;
  nfsEndpoint: string;
  regionId: string;
  networkId: string;
  accessMode: "read_write" | "read_only";
  connectionType: "direct" | "cross_connect";
  eligibility: "eligible" | "unverified" | "ineligible";
  eligibilityReason?: string;
}