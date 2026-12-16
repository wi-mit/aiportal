export type VolumeLifecycleStatus =
  | "available"
  | "in-use"
  | "creating"
  | "resizing"
  | "deleting"
  | "error"
  | "attaching"
  | "detaching";

export type VolumeRole = "boot" | "data" | "service-managed";

export type VolumeRetentionPolicy = "delete-on-termination" | "retain";

export interface VolumeAttachmentInfo {
  instanceId: string;
  instanceName: string;
  attachmentStatus: "attached" | "attaching" | "detaching";
  attachedAt: string;
  deviceName?: string;
  mountPath?: string;
}

export interface StorageVolume {
  id: string;
  name: string;
  description?: string;
  organizationId: string;
  regionId: string;
  storageTypeId: string;
  sizeGb: number;
  role: VolumeRole;
  status: VolumeLifecycleStatus;
  attachment?: VolumeAttachmentInfo;
  retentionPolicy?: VolumeRetentionPolicy;
  sourceSnapshotId?: string;
  serviceOwner?: { type: "notebook"; resourceId: string; name: string };
  createdAt: string;
  updatedAt: string;
}

export type SnapshotStatus = "available" | "creating" | "deleting" | "error";

export interface VolumeSnapshot {
  id: string;
  name: string;
  description?: string;
  organizationId: string;
  sourceVolumeId: string;
  sourceVolumeName: string;
  sourceSizeGb: number;
  regionId: string;
  status: SnapshotStatus;
  createdAt: string;
  updatedAt: string;
}

export type BucketAccessMode = "private";

export interface ObjectBucket {
  id: string;
  name: string;
  organizationId: string;
  regionId: string;
  accessMode: BucketAccessMode;
  versioningEnabled: boolean;
  objectCount: number;
  storedBytes: number;
  status: "active" | "deleting";
  createdAt: string;
  updatedAt: string;
}

export type ObjectDataAvailability = "metadata-only" | "local-demo";

export interface StorageObject {
  id: string;
  bucketId: string;
  objectKey: string;
  name: string;
  isFolder: boolean;
  sizeBytes: number;
  contentType?: string;
  lastModified: string;
  dataAvailability: ObjectDataAvailability;
  etag?: string;
  createdAt: string;
  updatedAt: string;
}

export type StorageResourceType = "volume" | "snapshot" | "bucket" | "object";

export interface StorageActivityEvent {
  id: string;
  resourceType: StorageResourceType;
  resourceId: string;
  action: string;
  message: string;
  status: "success" | "info" | "warning" | "error";
  timestamp: string;
}