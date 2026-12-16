import type { StorageVolume, VolumeSnapshot, ObjectBucket } from "../mock/types";

export interface VolumeListFilters {
  search: string;
  status: string;
  storageType: string;
  region: string;
  attachment: string;
}

export function filterVolumes(
  rows: StorageVolume[],
  filters: VolumeListFilters,
): StorageVolume[] {
  const q = filters.search.trim().toLowerCase();
  return rows.filter((vol) => {
    if (q) {
      const hay = `${vol.name} ${vol.id}`.toLowerCase();
      if (!hay.includes(q)) {
        return false;
      }
    }
    if (filters.status !== "all" && vol.status !== filters.status) {
      return false;
    }
    if (filters.storageType !== "all" && vol.storageTypeId !== filters.storageType) {
      return false;
    }
    if (filters.region !== "all" && vol.regionId !== filters.region) {
      return false;
    }
    if (filters.attachment === "attached" && !vol.attachment) {
      return false;
    }
    if (filters.attachment === "unattached" && vol.attachment) {
      return false;
    }
    return true;
  });
}

export function computeVolumeStats(volumes: StorageVolume[]) {
  const active = volumes.filter((v) => v.status !== "deleting");
  return {
    total: active.length,
    attached: active.filter((v) => v.attachment?.attachmentStatus === "attached").length,
    available: active.filter(
      (v) => v.status === "available" && !v.attachment,
    ).length,
    provisionedGb: active.reduce((sum, v) => sum + v.sizeGb, 0),
  };
}

export function filterSnapshots(
  rows: VolumeSnapshot[],
  search: string,
  status: string,
  region: string,
  sourceVolumeId: string,
): VolumeSnapshot[] {
  const q = search.trim().toLowerCase();
  return rows.filter((snap) => {
    if (q) {
      const hay = `${snap.name} ${snap.id} ${snap.sourceVolumeName}`.toLowerCase();
      if (!hay.includes(q)) {
        return false;
      }
    }
    if (status !== "all" && snap.status !== status) {
      return false;
    }
    if (region !== "all" && snap.regionId !== region) {
      return false;
    }
    if (sourceVolumeId !== "all" && snap.sourceVolumeId !== sourceVolumeId) {
      return false;
    }
    return true;
  });
}

export function computeSnapshotStats(snapshots: VolumeSnapshot[]) {
  const active = snapshots.filter((s) => s.status !== "deleting");
  return {
    total: active.length,
    available: active.filter((s) => s.status === "available").length,
    creating: active.filter((s) => s.status === "creating").length,
    sourceCapacityGb: active.reduce((sum, s) => sum + s.sourceSizeGb, 0),
  };
}

export function filterBuckets(rows: ObjectBucket[], search: string, region: string) {
  const q = search.trim().toLowerCase();
  return rows.filter((b) => {
    if (q && !b.name.toLowerCase().includes(q) && !b.id.toLowerCase().includes(q)) {
      return false;
    }
    if (region !== "all" && b.regionId !== region) {
      return false;
    }
    return true;
  });
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) {
    return `${bytes} B`;
  }
  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }
  if (bytes < 1024 * 1024 * 1024) {
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
}