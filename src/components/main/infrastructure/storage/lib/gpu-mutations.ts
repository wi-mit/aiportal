import type { AttachedVolumeRecord, GpuInstanceRecord } from "@/components/main/infrastructure/gpu-instances/mock/types";
import { generateVolumeId } from "./records";
import {
  readGpuInstancesFromStorage,
  writeGpuInstancesToStorage,
} from "./sync-gpu";

export function attachDataVolumeOnInstance(
  instanceId: string,
  volume: {
    id: string;
    name: string;
    sizeGb: number;
    storageTypeId: string;
    mountPath?: string;
  },
): void {
  const instances = readGpuInstancesFromStorage();
  const next = instances.map((inst) => {
    if (inst.id !== instanceId) {
      return inst;
    }
    const record: AttachedVolumeRecord = {
      id: volume.id,
      source: "EXISTING",
      name: volume.name,
      existingVolumeId: volume.id,
      sizeGb: volume.sizeGb,
      storageTypeId: volume.storageTypeId,
      deleteOnTermination: false,
      attachmentMode: "READ_WRITE",
      mountPath: volume.mountPath ?? `/mnt/${volume.name.replace(/[^a-z0-9-]/gi, "-").toLowerCase()}`,
      autoMount: true,
      attachmentStatus: "attached",
    };
  const exists = (inst.runtimeVolumes ?? []).some((v) => v.id === volume.id);
  const runtimeVolumes = exists
    ? (inst.runtimeVolumes ?? []).map((v) =>
        v.id === volume.id ? { ...record } : v,
      )
    : [...(inst.runtimeVolumes ?? []), record];
    return { ...inst, runtimeVolumes, updatedAt: new Date().toISOString() };
  });
  writeGpuInstancesToStorage(next);
}

export function detachDataVolumeOnInstance(instanceId: string, volumeId: string): void {
  const instances = readGpuInstancesFromStorage();
  const next = instances.map((inst) => {
    if (inst.id !== instanceId) {
      return inst;
    }
    return {
      ...inst,
      runtimeVolumes: (inst.runtimeVolumes ?? []).map((v) =>
        v.id === volumeId ? { ...v, attachmentStatus: "detached" as const } : v,
      ),
      updatedAt: new Date().toISOString(),
    };
  });
  writeGpuInstancesToStorage(next);
}

export function resizeBootVolumeOnInstance(instanceId: string, sizeGb: number): void {
  const instances = readGpuInstancesFromStorage();
  const next = instances.map((inst) =>
    inst.id === instanceId
      ? {
          ...inst,
          form: { ...inst.form, bootDiskSizeGb: sizeGb },
          updatedAt: new Date().toISOString(),
        }
      : inst,
  );
  writeGpuInstancesToStorage(next);
}

export function findAttachableInstances(
  instances: GpuInstanceRecord[],
  regionId: string,
): GpuInstanceRecord[] {
  return instances.filter(
    (i) =>
      i.form.regionId === regionId &&
      (i.status === "running" || i.status === "stopped"),
  );
}

export function newDataVolumeForGpuForm(
  name: string,
  sizeGb: number,
  storageTypeId: string,
): AttachedVolumeRecord {
  return {
    id: generateVolumeId(),
    source: "NEW",
    name,
    sizeGb,
    storageTypeId,
    deleteOnTermination: false,
    attachmentMode: "READ_WRITE",
    mountPath: `/mnt/${name.replace(/[^a-z0-9-]/gi, "-").toLowerCase()}`,
    autoMount: true,
    attachmentStatus: "attached",
  };
}