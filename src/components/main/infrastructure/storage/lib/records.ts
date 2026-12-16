import type { StorageActivityEvent } from "../mock/types";

export function generateVolumeId(): string {
  return `vol-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

export function generateSnapshotId(): string {
  return `snap-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

export function generateBucketId(): string {
  return `bucket-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

export function generateObjectId(): string {
  return `obj-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

export function bootVolumeIdForInstance(instanceId: string): string {
  return `vol-boot-${instanceId}`;
}

export function shortResourceId(id: string): string {
  if (id.length <= 14) {
    return id;
  }
  return `${id.slice(0, 10)}…${id.slice(-4)}`;
}

export function createStorageActivity(
  partial: Omit<StorageActivityEvent, "id" | "timestamp"> & { timestamp?: string },
): StorageActivityEvent {
  return {
    id: `stor-act-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
    timestamp: partial.timestamp ?? new Date().toISOString(),
    ...partial,
  };
}