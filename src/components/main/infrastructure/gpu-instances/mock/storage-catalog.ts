import { MOCK_ORGANIZATION } from "./catalog";
import type { StorageTypeOption } from "./types";

export interface ExistingVolumeMock {
  id: string;
  name: string;
  organizationId: string;
  projectId: string;
  regionId: string;
  storageTypeId: string;
  sizeGb: number;
  status: "available" | "in-use";
  attachmentMode: "READ_WRITE" | "READ_ONLY";
}

export interface BackupPolicyMock {
  id: string;
  label: string;
  frequency: string;
  retentionDays: number;
}

/** Shared filesystem attach is not enabled in this demo. */
export const MOCK_SHARED_STORAGE_ENABLED = false;

/** Automatic backup scheduling is not enabled for this demo organization. */
export const MOCK_BACKUP_SCHEDULING_ENABLED = false;

export const MOCK_BACKUP_POLICIES: BackupPolicyMock[] = [
  { id: "daily-7d", label: "Daily · 7-day retention", frequency: "daily", retentionDays: 7 },
  { id: "weekly-30d", label: "Weekly · 30-day retention", frequency: "weekly", retentionDays: 30 },
];

export const MOCK_EXISTING_VOLUMES: ExistingVolumeMock[] = [
  {
    id: "vol-datasets-north",
    name: "ai-datasets-north",
    organizationId: MOCK_ORGANIZATION.id,
    projectId: "proj-gitex-production",
    regionId: "aiportal-dso-dubai",
    storageTypeId: "premium-ssd",
    sizeGb: 512,
    status: "available",
    attachmentMode: "READ_WRITE",
  },
  {
    id: "vol-models-central",
    name: "model-checkpoints",
    organizationId: MOCK_ORGANIZATION.id,
    projectId: "proj-gitex-production",
    regionId: "aiportal-dso-dubai",
    storageTypeId: "standard-ssd",
    sizeGb: 256,
    status: "available",
    attachmentMode: "READ_WRITE",
  },
];

export const STORAGE_PLAN_META: Record<
  string,
  Pick<StorageTypeOption, "description" | "regionIds" | "sizeIncrementGb" | "available"> & {
    performanceHint?: string;
  }
> = {
  "standard-ssd": {
    description: "General-purpose persistent storage for the OS and applications.",
    regionIds: ["aiportal-dso-dubai"],
    sizeIncrementGb: 1,
    available: true,
    performanceHint: "Balanced IOPS",
  },
  "premium-ssd": {
    description: "Higher-performance storage for stronger disk I/O.",
    regionIds: ["aiportal-dso-dubai"],
    sizeIncrementGb: 1,
    available: true,
    performanceHint: "Enhanced IOPS",
  },
  nvme: {
    description: "Storage optimized for supported high-throughput workloads.",
    regionIds: ["aiportal-dso-dubai"],
    sizeIncrementGb: 10,
    available: true,
    performanceHint: "High throughput",
  },
};

export const BOOT_SIZE_PRESETS = [100, 200, 500] as const;

export const PROTECTED_MOUNT_PATHS = ["/", "/boot", "/etc", "/bin", "/sbin", "/usr"];