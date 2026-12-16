"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { MOCK_ORGANIZATION } from "@/components/main/infrastructure/gpu-instances/mock/catalog";
import { STORAGE_TYPES } from "@/components/main/infrastructure/gpu-instances/mock/catalog";
import type {
  ObjectBucket,
  StorageActivityEvent,
  StorageObject,
  StorageVolume,
  VolumeSnapshot,
} from "../mock/types";
import {
  STORAGE_MODULE_KEYS,
  readJsonStorage,
  writeJsonStorage,
} from "../lib/persistence";
import {
  attachDataVolumeOnInstance,
  detachDataVolumeOnInstance,
  resizeBootVolumeOnInstance,
} from "../lib/gpu-mutations";
import {
  buildVolumesFromGpuInstances,
  mergeVolumesPreservingUserVolumes,
  readGpuInstancesFromStorage,
} from "../lib/sync-gpu";
import {
  bootVolumeIdForInstance,
  createStorageActivity,
  generateBucketId,
  generateObjectId,
  generateSnapshotId,
  generateVolumeId,
} from "../lib/records";
import {
  DEMO_OBJECT_MAX_BYTES,
  deleteObjectBlob,
  getObjectBlob,
  putObjectBlob,
} from "../lib/object-blob-store";

const LIFECYCLE_MS = 1200;

interface StorageStoreValue {
  hydrated: boolean;
  volumes: StorageVolume[];
  snapshots: VolumeSnapshot[];
  buckets: ObjectBucket[];
  objects: StorageObject[];
  activity: StorageActivityEvent[];
  refreshFromStorage: () => void;
  getVolume: (id: string) => StorageVolume | undefined;
  getSnapshot: (id: string) => VolumeSnapshot | undefined;
  getBucket: (id: string) => ObjectBucket | undefined;
  createVolume: (input: {
    name: string;
    description?: string;
    regionId: string;
    storageTypeId: string;
    sizeGb: number;
    attachInstanceId?: string;
    sourceSnapshotId?: string;
  }) => StorageVolume;
  attachVolume: (volumeId: string, instanceId: string) => Promise<void>;
  detachVolume: (volumeId: string) => Promise<void>;
  resizeVolume: (volumeId: string, newSizeGb: number) => Promise<void>;
  deleteVolume: (volumeId: string) => Promise<void>;
  createSnapshot: (input: {
    name: string;
    description?: string;
    sourceVolumeId: string;
  }) => VolumeSnapshot;
  createVolumeFromSnapshot: (input: {
    snapshotId: string;
    name: string;
    regionId: string;
    storageTypeId: string;
    sizeGb: number;
  }) => StorageVolume;
  deleteSnapshot: (id: string) => void;
  updateSnapshotMeta: (
    id: string,
    patch: { name?: string; description?: string },
  ) => void;
  createBucket: (input: { name: string; regionId: string }) => ObjectBucket;
  deleteBucket: (id: string) => Promise<{ ok: boolean; reason?: string }>;
  listObjectsInBucket: (bucketId: string, prefix: string) => StorageObject[];
  uploadMockObjects: (
    bucketId: string,
    prefix: string,
    files: File[],
    onProgress?: (pct: number) => void,
  ) => Promise<void>;
  createFolder: (bucketId: string, prefix: string, folderName: string) => void;
  deleteObject: (objectId: string) => Promise<void>;
  downloadObject: (objectId: string) => Promise<void>;
  recordActivity: (
    event: Omit<StorageActivityEvent, "id" | "timestamp">,
  ) => void;
}

const StorageContext = createContext<StorageStoreValue | null>(null);

function persistAll(state: {
  volumes: StorageVolume[];
  snapshots: VolumeSnapshot[];
  buckets: ObjectBucket[];
  objects: StorageObject[];
  activity: StorageActivityEvent[];
}) {
  writeJsonStorage(STORAGE_MODULE_KEYS.volumes, state.volumes, { notify: true });
  writeJsonStorage(STORAGE_MODULE_KEYS.snapshots, state.snapshots, { notify: true });
  writeJsonStorage(STORAGE_MODULE_KEYS.buckets, state.buckets, { notify: true });
  writeJsonStorage(STORAGE_MODULE_KEYS.objects, state.objects, { notify: true });
  writeJsonStorage(STORAGE_MODULE_KEYS.activity, state.activity, { notify: true });
}

function syncVolumesFromGpu(current: StorageVolume[]): StorageVolume[] {
  const instances = readGpuInstancesFromStorage();
  const map = new Map(current.map((v) => [v.id, v]));
  const built = buildVolumesFromGpuInstances(instances, map);
  return mergeVolumesPreservingUserVolumes(built, current);
}

function normalizePrefix(prefix: string): string {
  if (!prefix || prefix === "/") {
    return "";
  }
  const trimmed = prefix.replace(/^\/+/, "");
  return trimmed.endsWith("/") ? trimmed : `${trimmed}/`;
}

export function StorageProvider({ children }: { children: ReactNode }) {
  const [volumes, setVolumes] = useState<StorageVolume[]>([]);
  const [snapshots, setSnapshots] = useState<VolumeSnapshot[]>([]);
  const [buckets, setBuckets] = useState<ObjectBucket[]>([]);
  const [objects, setObjects] = useState<StorageObject[]>([]);
  const [activity, setActivity] = useState<StorageActivityEvent[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const stateRef = useRef({ volumes, snapshots, buckets, objects, activity });
  stateRef.current = { volumes, snapshots, buckets, objects, activity };

  const apply = useCallback(
    (patch: Partial<typeof stateRef.current>) => {
      const next = { ...stateRef.current, ...patch };
      setVolumes(next.volumes);
      setSnapshots(next.snapshots);
      setBuckets(next.buckets);
      setObjects(next.objects);
      setActivity(next.activity);
      persistAll(next);
    },
    [],
  );

  const recordActivity = useCallback(
    (event: Omit<StorageActivityEvent, "id" | "timestamp">) => {
      const row = createStorageActivity(event);
      apply({ activity: [row, ...stateRef.current.activity].slice(0, 500) });
    },
    [apply],
  );

  const refreshFromStorage = useCallback(() => {
    const loadedVolumes = readJsonStorage<StorageVolume[]>(STORAGE_MODULE_KEYS.volumes, []);
    const synced = syncVolumesFromGpu(loadedVolumes);
    setVolumes(synced);
    setSnapshots(readJsonStorage(STORAGE_MODULE_KEYS.snapshots, []));
    setBuckets(readJsonStorage(STORAGE_MODULE_KEYS.buckets, []));
    setObjects(readJsonStorage(STORAGE_MODULE_KEYS.objects, []));
    setActivity(readJsonStorage(STORAGE_MODULE_KEYS.activity, []));
    writeJsonStorage(STORAGE_MODULE_KEYS.volumes, synced);
  }, []);

  useEffect(() => {
    refreshFromStorage();
    setHydrated(true);

    const onModule = () => refreshFromStorage();
    const onGpu = () => refreshFromStorage();
    window.addEventListener("storage-module-sync", onModule);
    window.addEventListener("gpu-instances-storage", onGpu);
    const onStorage = (e: StorageEvent) => {
      if (
        e.key?.startsWith("storage:") ||
        e.key?.startsWith("gpu-instances:")
      ) {
        refreshFromStorage();
      }
    };
    window.addEventListener("storage", onStorage);
    return () => {
      window.removeEventListener("storage-module-sync", onModule);
      window.removeEventListener("gpu-instances-storage", onGpu);
      window.removeEventListener("storage", onStorage);
    };
  }, [refreshFromStorage]);

  const getVolume = useCallback(
    (id: string) => volumes.find((v) => v.id === id),
    [volumes],
  );

  const getSnapshot = useCallback(
    (id: string) => snapshots.find((s) => s.id === id),
    [snapshots],
  );

  const getBucket = useCallback(
    (id: string) => buckets.find((b) => b.id === id),
    [buckets],
  );

  const createVolume = useCallback(
    (input: {
      name: string;
      description?: string;
      regionId: string;
      storageTypeId: string;
      sizeGb: number;
      attachInstanceId?: string;
      sourceSnapshotId?: string;
    }) => {
      const now = new Date().toISOString();
      const id = generateVolumeId();
      const vol: StorageVolume = {
        id,
        name: input.name.trim(),
        description: input.description?.trim(),
        organizationId: MOCK_ORGANIZATION.id,
        regionId: input.regionId,
        storageTypeId: input.storageTypeId,
        sizeGb: input.sizeGb,
        role: "data",
        status: "creating",
        retentionPolicy: "retain",
        sourceSnapshotId: input.sourceSnapshotId,
        createdAt: now,
        updatedAt: now,
      };
      const nextVolumes = [vol, ...stateRef.current.volumes];
      apply({ volumes: nextVolumes });
      recordActivity({
        resourceType: "volume",
        resourceId: id,
        action: "created",
        message: `Volume ${vol.name} creation started.`,
        status: "info",
      });

      window.setTimeout(() => {
        let updated: StorageVolume = {
          ...vol,
          status: input.attachInstanceId ? "attaching" : "available",
          updatedAt: new Date().toISOString(),
        };
        if (input.attachInstanceId) {
          const instances = readGpuInstancesFromStorage();
          const inst = instances.find((i) => i.id === input.attachInstanceId);
          if (inst) {
            attachDataVolumeOnInstance(input.attachInstanceId, {
              id,
              name: vol.name,
              sizeGb: vol.sizeGb,
              storageTypeId: vol.storageTypeId,
            });
            updated = {
              ...updated,
              status: "in-use",
              attachment: {
                instanceId: inst.id,
                instanceName: inst.form.instanceName,
                attachmentStatus: "attached",
                attachedAt: new Date().toISOString(),
              },
            };
          } else {
            updated = { ...updated, status: "available" };
          }
        } else {
          updated = { ...updated, status: "available" };
        }
        const merged = stateRef.current.volumes.map((v) =>
          v.id === id ? updated : v,
        );
        const synced = syncVolumesFromGpu(merged);
        apply({ volumes: synced });
        recordActivity({
          resourceType: "volume",
          resourceId: id,
          action: "ready",
          message: `Volume ${vol.name} is ${updated.status}.`,
          status: "success",
        });
      }, LIFECYCLE_MS);

      return vol;
    },
    [apply, recordActivity],
  );

  const attachVolume = useCallback(
    async (volumeId: string, instanceId: string) => {
      const vol = stateRef.current.volumes.find((v) => v.id === volumeId);
      if (!vol || vol.role === "boot" || vol.serviceOwner) {
        throw new Error("invalid");
      }
      if (vol.attachment || vol.status !== "available") {
        throw new Error("unavailable");
      }
      const instances = readGpuInstancesFromStorage();
      const inst = instances.find((i) => i.id === instanceId);
      if (!inst || inst.form.regionId !== vol.regionId) {
        throw new Error("incompatible");
      }
      const attaching = {
        ...vol,
        status: "attaching" as const,
        updatedAt: new Date().toISOString(),
      };
      apply({
        volumes: stateRef.current.volumes.map((v) =>
          v.id === volumeId ? attaching : v,
        ),
      });
      await new Promise((r) => setTimeout(r, LIFECYCLE_MS));
      attachDataVolumeOnInstance(instanceId, {
        id: vol.id,
        name: vol.name,
        sizeGb: vol.sizeGb,
        storageTypeId: vol.storageTypeId,
      });
      const synced = syncVolumesFromGpu(stateRef.current.volumes);
      apply({ volumes: synced });
      recordActivity({
        resourceType: "volume",
        resourceId: volumeId,
        action: "attached",
        message: `Attached to ${inst.form.instanceName}.`,
        status: "success",
      });
    },
    [apply, recordActivity],
  );

  const detachVolume = useCallback(
    async (volumeId: string) => {
      const vol = stateRef.current.volumes.find((v) => v.id === volumeId);
      if (!vol?.attachment || vol.role === "boot" || vol.serviceOwner) {
        throw new Error("blocked");
      }
      const instanceId = vol.attachment.instanceId;
      apply({
        volumes: stateRef.current.volumes.map((v) =>
          v.id === volumeId
            ? { ...v, status: "detaching" as const, updatedAt: new Date().toISOString() }
            : v,
        ),
      });
      await new Promise((r) => setTimeout(r, LIFECYCLE_MS));
      detachDataVolumeOnInstance(instanceId, volumeId);
      const synced = syncVolumesFromGpu(stateRef.current.volumes);
      apply({ volumes: synced });
      recordActivity({
        resourceType: "volume",
        resourceId: volumeId,
        action: "detached",
        message: "Volume detached.",
        status: "info",
      });
    },
    [apply, recordActivity],
  );

  const resizeVolume = useCallback(
    async (volumeId: string, newSizeGb: number) => {
      const vol = stateRef.current.volumes.find((v) => v.id === volumeId);
      if (!vol || newSizeGb <= vol.sizeGb) {
        throw new Error("invalid");
      }
      const type = STORAGE_TYPES.find((t) => t.id === vol.storageTypeId);
      if (type && newSizeGb > (type.maxBootGb ?? 8000)) {
        throw new Error("limit");
      }
      apply({
        volumes: stateRef.current.volumes.map((v) =>
          v.id === volumeId
            ? { ...v, status: "resizing" as const, updatedAt: new Date().toISOString() }
            : v,
        ),
      });
      await new Promise((r) => setTimeout(r, LIFECYCLE_MS));
      if (vol.role === "boot" && vol.attachment) {
        resizeBootVolumeOnInstance(vol.attachment.instanceId, newSizeGb);
      }
      const resized = stateRef.current.volumes.map((v) =>
        v.id === volumeId
          ? {
              ...v,
              sizeGb: newSizeGb,
              status:
                v.attachment?.attachmentStatus === "attached"
                  ? ("in-use" as const)
                  : ("available" as const),
              updatedAt: new Date().toISOString(),
            }
          : v,
      );
      apply({ volumes: syncVolumesFromGpu(resized) });
      recordActivity({
        resourceType: "volume",
        resourceId: volumeId,
        action: "resized",
        message: `Resized to ${newSizeGb} GB.`,
        status: "success",
      });
    },
    [apply, recordActivity],
  );

  const deleteVolume = useCallback(
    async (volumeId: string) => {
      const vol = stateRef.current.volumes.find((v) => v.id === volumeId);
      if (!vol || vol.attachment || vol.role === "boot" || vol.serviceOwner) {
        throw new Error("blocked");
      }
      apply({
        volumes: stateRef.current.volumes.map((v) =>
          v.id === volumeId
            ? { ...v, status: "deleting" as const, updatedAt: new Date().toISOString() }
            : v,
        ),
      });
      await new Promise((r) => setTimeout(r, LIFECYCLE_MS));
      const next = stateRef.current.volumes.filter((v) => v.id !== volumeId);
      apply({ volumes: next });
      recordActivity({
        resourceType: "volume",
        resourceId: volumeId,
        action: "deleted",
        message: `Volume ${vol.name} deleted.`,
        status: "warning",
      });
    },
    [apply, recordActivity],
  );

  const createSnapshot = useCallback(
    (input: { name: string; description?: string; sourceVolumeId: string }) => {
      const source = stateRef.current.volumes.find((v) => v.id === input.sourceVolumeId);
      if (!source) {
        throw new Error("missing");
      }
      const now = new Date().toISOString();
      const id = generateSnapshotId();
      const snap: VolumeSnapshot = {
        id,
        name: input.name.trim(),
        description: input.description?.trim(),
        organizationId: MOCK_ORGANIZATION.id,
        sourceVolumeId: source.id,
        sourceVolumeName: source.name,
        sourceSizeGb: source.sizeGb,
        regionId: source.regionId,
        status: "creating",
        createdAt: now,
        updatedAt: now,
      };
      apply({ snapshots: [snap, ...stateRef.current.snapshots] });
      recordActivity({
        resourceType: "snapshot",
        resourceId: id,
        action: "creating",
        message: `Snapshot ${snap.name} started.`,
        status: "info",
      });
      window.setTimeout(() => {
        const ready = stateRef.current.snapshots.map((s) =>
          s.id === id ? { ...s, status: "available" as const, updatedAt: new Date().toISOString() } : s,
        );
        apply({ snapshots: ready });
        recordActivity({
          resourceType: "snapshot",
          resourceId: id,
          action: "ready",
          message: `Snapshot ${snap.name} is available.`,
          status: "success",
        });
      }, LIFECYCLE_MS);
      return snap;
    },
    [apply, recordActivity],
  );

  const createVolumeFromSnapshot = useCallback(
    (input: {
      snapshotId: string;
      name: string;
      regionId: string;
      storageTypeId: string;
      sizeGb: number;
    }) => {
      const snap = stateRef.current.snapshots.find((s) => s.id === input.snapshotId);
      if (!snap || snap.status !== "available") {
        throw new Error("invalid");
      }
      if (input.sizeGb < snap.sourceSizeGb) {
        throw new Error("size");
      }
      if (input.regionId !== snap.regionId) {
        throw new Error("region");
      }
      return createVolume({
        name: input.name,
        regionId: input.regionId,
        storageTypeId: input.storageTypeId,
        sizeGb: input.sizeGb,
        sourceSnapshotId: snap.id,
      });
    },
    [createVolume],
  );

  const deleteSnapshot = useCallback(
    (id: string) => {
      const snap = stateRef.current.snapshots.find((s) => s.id === id);
      if (!snap) {
        return;
      }
      apply({
        snapshots: stateRef.current.snapshots.filter((s) => s.id !== id),
      });
      recordActivity({
        resourceType: "snapshot",
        resourceId: id,
        action: "deleted",
        message: `Snapshot ${snap.name} deleted.`,
        status: "warning",
      });
    },
    [apply, recordActivity],
  );

  const updateSnapshotMeta = useCallback(
    (id: string, patch: { name?: string; description?: string }) => {
      apply({
        snapshots: stateRef.current.snapshots.map((s) =>
          s.id === id
            ? {
                ...s,
                ...patch,
                updatedAt: new Date().toISOString(),
              }
            : s,
        ),
      });
    },
    [apply],
  );

  const createBucket = useCallback(
    (input: { name: string; regionId: string }) => {
      const now = new Date().toISOString();
      const bucket: ObjectBucket = {
        id: generateBucketId(),
        name: input.name.trim().toLowerCase(),
        organizationId: MOCK_ORGANIZATION.id,
        regionId: input.regionId,
        accessMode: "private",
        versioningEnabled: false,
        objectCount: 0,
        storedBytes: 0,
        status: "active",
        createdAt: now,
        updatedAt: now,
      };
      apply({ buckets: [bucket, ...stateRef.current.buckets] });
      recordActivity({
        resourceType: "bucket",
        resourceId: bucket.id,
        action: "created",
        message: `Bucket ${bucket.name} created.`,
        status: "success",
      });
      return bucket;
    },
    [apply, recordActivity],
  );

  const recomputeBucketStats = (bucketId: string, objRows: StorageObject[]) => {
    const inBucket = objRows.filter((o) => o.bucketId === bucketId && !o.isFolder);
    const bytes = inBucket.reduce((s, o) => s + o.sizeBytes, 0);
    return { objectCount: inBucket.length, storedBytes: bytes };
  };

  const deleteBucket = useCallback(
    async (id: string) => {
      const bucket = stateRef.current.buckets.find((b) => b.id === id);
      if (!bucket) {
        return { ok: false, reason: "missing" };
      }
      const hasObjects = stateRef.current.objects.some(
        (o) => o.bucketId === id && !o.isFolder,
      );
      if (hasObjects) {
        return { ok: false, reason: "nonempty" };
      }
      apply({
        buckets: stateRef.current.buckets.filter((b) => b.id !== id),
        objects: stateRef.current.objects.filter((o) => o.bucketId !== id),
      });
      recordActivity({
        resourceType: "bucket",
        resourceId: id,
        action: "deleted",
        message: `Bucket ${bucket.name} deleted.`,
        status: "warning",
      });
      return { ok: true };
    },
    [apply, recordActivity],
  );

  const listObjectsInBucket = useCallback(
    (bucketId: string, prefix: string) => {
      const norm = normalizePrefix(prefix);
      const rows = stateRef.current.objects.filter((o) => o.bucketId === bucketId);
      const childNames = new Set<string>();
      const direct: StorageObject[] = [];

      for (const obj of rows) {
        if (!obj.objectKey.startsWith(norm)) {
          continue;
        }
        const rest = obj.objectKey.slice(norm.length);
        if (!rest) {
          continue;
        }
        const slash = rest.indexOf("/");
        if (slash === -1) {
          if (!obj.isFolder) {
            direct.push(obj);
          }
        } else {
          childNames.add(rest.slice(0, slash + 1));
        }
      }
      for (const folderSuffix of childNames) {
        const key = `${norm}${folderSuffix}`;
        const existing = rows.find((o) => o.objectKey === key && o.isFolder);
        direct.push(
          existing ?? {
            id: `folder-${key}`,
            bucketId,
            objectKey: key,
            name: folderSuffix.replace(/\/$/, ""),
            isFolder: true,
            sizeBytes: 0,
            lastModified: new Date().toISOString(),
            dataAvailability: "metadata-only",
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          },
        );
      }
      return direct.sort((a, b) => {
        if (a.isFolder !== b.isFolder) {
          return a.isFolder ? -1 : 1;
        }
        return a.name.localeCompare(b.name);
      });
    },
    [],
  );

  const uploadMockObjects = useCallback(
    async (
      bucketId: string,
      prefix: string,
      files: File[],
      onProgress?: (pct: number) => void,
    ) => {
      const norm = normalizePrefix(prefix);
      let done = 0;
      const newRows: StorageObject[] = [...stateRef.current.objects];
      for (const file of files) {
        if (file.size > DEMO_OBJECT_MAX_BYTES) {
          throw new Error("size");
        }
        const key = `${norm}${file.name}`;
        const existing = newRows.find((o) => o.bucketId === bucketId && o.objectKey === key);
        const id = existing?.id ?? generateObjectId();
        const hasBytes = file.size > 0;
        if (hasBytes) {
          const buf = await file.arrayBuffer();
          await putObjectBlob(id, buf, file.type || "application/octet-stream");
        }
        const row: StorageObject = {
          id,
          bucketId,
          objectKey: key,
          name: file.name,
          isFolder: false,
          sizeBytes: file.size,
          contentType: file.type || undefined,
          lastModified: new Date().toISOString(),
          dataAvailability: hasBytes ? "local-demo" : "metadata-only",
          etag: hasBytes ? `demo-${file.size}` : undefined,
          createdAt: existing?.createdAt ?? new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        if (existing) {
          const idx = newRows.findIndex((o) => o.id === id);
          newRows[idx] = row;
        } else {
          newRows.push(row);
        }
        done += 1;
        onProgress?.(Math.round((done / files.length) * 100));
        await new Promise((r) => setTimeout(r, 400));
      }
      const stats = recomputeBucketStats(bucketId, newRows);
      apply({
        objects: newRows,
        buckets: stateRef.current.buckets.map((b) =>
          b.id === bucketId ? { ...b, ...stats, updatedAt: new Date().toISOString() } : b,
        ),
      });
      recordActivity({
        resourceType: "bucket",
        resourceId: bucketId,
        action: "upload",
        message: `${files.length} object(s) uploaded (demo simulation).`,
        status: "success",
      });
    },
    [apply, recordActivity],
  );

  const createFolder = useCallback(
    (bucketId: string, prefix: string, folderName: string) => {
      const safe = folderName.replace(/[^a-zA-Z0-9._-]/g, "-").replace(/^\.+/, "");
      if (!safe) {
        return;
      }
      const norm = normalizePrefix(prefix);
      const key = `${norm}${safe}/`;
      if (stateRef.current.objects.some((o) => o.bucketId === bucketId && o.objectKey === key)) {
        return;
      }
      const row: StorageObject = {
        id: generateObjectId(),
        bucketId,
        objectKey: key,
        name: safe,
        isFolder: true,
        sizeBytes: 0,
        lastModified: new Date().toISOString(),
        dataAvailability: "metadata-only",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      apply({ objects: [...stateRef.current.objects, row] });
    },
    [apply],
  );

  const deleteObject = useCallback(
    async (objectId: string) => {
      const obj = stateRef.current.objects.find((o) => o.id === objectId);
      if (!obj) {
        return;
      }
      if (obj.isFolder) {
        const prefix = obj.objectKey;
        const toRemove = stateRef.current.objects.filter(
          (o) => o.bucketId === obj.bucketId && o.objectKey.startsWith(prefix),
        );
        for (const row of toRemove) {
          if (row.dataAvailability === "local-demo") {
            await deleteObjectBlob(row.id);
          }
        }
        const next = stateRef.current.objects.filter(
          (o) => !(o.bucketId === obj.bucketId && o.objectKey.startsWith(prefix)),
        );
        const stats = recomputeBucketStats(obj.bucketId, next);
        apply({
          objects: next,
          buckets: stateRef.current.buckets.map((b) =>
            b.id === obj.bucketId ? { ...b, ...stats, updatedAt: new Date().toISOString() } : b,
          ),
        });
      } else {
        if (obj.dataAvailability === "local-demo") {
          await deleteObjectBlob(obj.id);
        }
        const next = stateRef.current.objects.filter((o) => o.id !== objectId);
        const stats = recomputeBucketStats(obj.bucketId, next);
        apply({
          objects: next,
          buckets: stateRef.current.buckets.map((b) =>
            b.id === obj.bucketId ? { ...b, ...stats, updatedAt: new Date().toISOString() } : b,
          ),
        });
      }
      recordActivity({
        resourceType: "object",
        resourceId: objectId,
        action: "deleted",
        message: `Deleted ${obj.objectKey}.`,
        status: "warning",
      });
    },
    [apply, recordActivity],
  );

  const downloadObject = useCallback(async (objectId: string) => {
    const obj = stateRef.current.objects.find((o) => o.id === objectId);
    if (!obj || obj.isFolder || obj.dataAvailability !== "local-demo") {
      throw new Error("unavailable");
    }
    const blob = await getObjectBlob(objectId);
    if (!blob) {
      throw new Error("missing");
    }
    const url = URL.createObjectURL(new Blob([blob.bytes], { type: blob.contentType }));
    const a = document.createElement("a");
    a.href = url;
    a.download = obj.name;
    a.click();
    URL.revokeObjectURL(url);
  }, []);

  const value = useMemo<StorageStoreValue>(
    () => ({
      hydrated,
      volumes,
      snapshots,
      buckets,
      objects,
      activity,
      refreshFromStorage,
      getVolume,
      getSnapshot,
      getBucket,
      createVolume,
      attachVolume,
      detachVolume,
      resizeVolume,
      deleteVolume,
      createSnapshot,
      createVolumeFromSnapshot,
      deleteSnapshot,
      updateSnapshotMeta,
      createBucket,
      deleteBucket,
      listObjectsInBucket,
      uploadMockObjects,
      createFolder,
      deleteObject,
      downloadObject,
      recordActivity,
    }),
    [
      hydrated,
      volumes,
      snapshots,
      buckets,
      objects,
      activity,
      refreshFromStorage,
      getVolume,
      getSnapshot,
      getBucket,
      createVolume,
      attachVolume,
      detachVolume,
      resizeVolume,
      deleteVolume,
      createSnapshot,
      createVolumeFromSnapshot,
      deleteSnapshot,
      updateSnapshotMeta,
      createBucket,
      deleteBucket,
      listObjectsInBucket,
      uploadMockObjects,
      createFolder,
      deleteObject,
      downloadObject,
      recordActivity,
    ],
  );

  return <StorageContext.Provider value={value}>{children}</StorageContext.Provider>;
}

export function useStorageStore() {
  const ctx = useContext(StorageContext);
  if (!ctx) {
    throw new Error("useStorageStore must be used within StorageProvider");
  }
  return ctx;
}

export { bootVolumeIdForInstance };