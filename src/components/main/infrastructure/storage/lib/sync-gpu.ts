import type { GpuInstanceRecord } from "@/components/main/infrastructure/gpu-instances/mock/types";
import { STORAGE_KEYS } from "@/components/main/infrastructure/gpu-instances/lib/storage";
import { readJsonStorage, writeJsonStorage } from "@/components/main/infrastructure/gpu-instances/lib/storage";
import { MOCK_EXISTING_VOLUMES } from "@/components/main/infrastructure/gpu-instances/mock/storage-catalog";
import { MOCK_ORGANIZATION } from "@/components/main/infrastructure/gpu-instances/mock/catalog";
import type { StorageVolume, VolumeLifecycleStatus } from "../mock/types";
import { bootVolumeIdForInstance } from "./records";

function mapGpuVolumeStatus(
  attached: boolean,
  attachmentStatus?: string,
): VolumeLifecycleStatus {
  if (attachmentStatus === "detached") {
    return "available";
  }
  return attached ? "in-use" : "available";
}

export function buildVolumesFromGpuInstances(
  instances: GpuInstanceRecord[],
  existingById: Map<string, StorageVolume>,
): StorageVolume[] {
  const next = new Map(existingById);

  for (const vol of MOCK_EXISTING_VOLUMES) {
    if (!next.has(vol.id)) {
      const now = new Date().toISOString();
      next.set(vol.id, {
        id: vol.id,
        name: vol.name,
        organizationId: vol.organizationId,
        regionId: vol.regionId,
        storageTypeId: vol.storageTypeId,
        sizeGb: vol.sizeGb,
        role: "data",
        status: vol.status === "in-use" ? "in-use" : "available",
        retentionPolicy: "retain",
        createdAt: now,
        updatedAt: now,
      });
    }
  }

  for (const instance of instances) {
    const bootId = bootVolumeIdForInstance(instance.id);
    const bootAttached = instance.status !== "deleting" && instance.status !== "failed";
    const bootStatus: VolumeLifecycleStatus = bootAttached ? "in-use" : "available";

    const bootExisting = next.get(bootId);
    next.set(bootId, {
      id: bootId,
      name: `${instance.form.instanceName}-boot`,
      organizationId: instance.form.organizationId,
      regionId: instance.form.regionId,
      storageTypeId: instance.form.bootDiskTypeId,
      sizeGb: instance.form.bootDiskSizeGb,
      role: "boot",
      status: bootExisting?.status === "resizing" ? "resizing" : bootStatus,
      attachment: bootAttached
        ? {
            instanceId: instance.id,
            instanceName: instance.form.instanceName,
            attachmentStatus: "attached",
            attachedAt: instance.createdAt,
            deviceName: "/dev/vda",
            mountPath: "/",
          }
        : undefined,
      retentionPolicy: "delete-on-termination",
      createdAt: bootExisting?.createdAt ?? instance.createdAt,
      updatedAt: new Date().toISOString(),
    });

    const runtimeVolumes =
      instance.runtimeVolumes ??
      instance.form.additionalVolumes.map((v) => ({
        ...v,
        attachmentStatus: "attached" as const,
      }));

    for (const rv of runtimeVolumes) {
      if (rv.source === "EXISTING" && rv.existingVolumeId) {
        const id = rv.existingVolumeId;
        const prev = next.get(id);
        const attached = rv.attachmentStatus === "attached";
        next.set(id, {
          id,
          name: rv.name,
          organizationId: instance.form.organizationId,
          regionId: instance.form.regionId,
          storageTypeId: rv.storageTypeId,
          sizeGb: rv.sizeGb,
          role: "data",
          status: mapGpuVolumeStatus(attached, rv.attachmentStatus),
          attachment: attached
            ? {
                instanceId: instance.id,
                instanceName: instance.form.instanceName,
                attachmentStatus: "attached",
                attachedAt: prev?.attachment?.attachedAt ?? instance.createdAt,
                mountPath: rv.mountPath,
              }
            : undefined,
          retentionPolicy: rv.deleteOnTermination ? "delete-on-termination" : "retain",
          createdAt: prev?.createdAt ?? instance.createdAt,
          updatedAt: new Date().toISOString(),
        });
        continue;
      }

      const id = rv.id;
      const prev = next.get(id);
      const attached = rv.attachmentStatus === "attached";
      next.set(id, {
        id,
        name: rv.name,
        organizationId: instance.form.organizationId,
        regionId: instance.form.regionId,
        storageTypeId: rv.storageTypeId,
        sizeGb: rv.sizeGb,
        role: "data",
        status: mapGpuVolumeStatus(attached, rv.attachmentStatus),
        attachment: attached
          ? {
              instanceId: instance.id,
              instanceName: instance.form.instanceName,
              attachmentStatus: "attached",
              attachedAt: prev?.attachment?.attachedAt ?? instance.createdAt,
              mountPath: rv.mountPath,
            }
          : undefined,
        retentionPolicy: rv.deleteOnTermination ? "delete-on-termination" : "retain",
        createdAt: prev?.createdAt ?? instance.createdAt,
        updatedAt: new Date().toISOString(),
      });
    }
  }

  for (const [id, vol] of next) {
    if (vol.role !== "boot" && vol.role !== "data") {
      continue;
    }
    if (vol.status === "creating" || vol.status === "resizing" || vol.status === "deleting") {
      continue;
    }
    const stillLinked = instances.some((inst) => {
      if (vol.attachment?.instanceId === inst.id && vol.attachment.attachmentStatus === "attached") {
        return true;
      }
      if (bootVolumeIdForInstance(inst.id) === id) {
        return inst.status !== "deleting" && inst.status !== "failed";
      }
      const rv = (inst.runtimeVolumes ?? []).find((v) => v.id === id);
      return rv?.attachmentStatus === "attached";
    });
    if (!stillLinked && vol.attachment && vol.role === "data") {
      if (vol.status !== "attaching" && vol.status !== "detaching") {
        next.set(id, {
          ...vol,
          attachment: undefined,
          status: "available",
          updatedAt: new Date().toISOString(),
        });
      }
    }
    if (!instances.some((i) => bootVolumeIdForInstance(i.id) === id) && vol.role === "boot") {
      next.delete(id);
    }
  }

  return Array.from(next.values());
}

export function mergeVolumesPreservingUserVolumes(
  incoming: StorageVolume[],
  current: StorageVolume[],
): StorageVolume[] {
  const byId = new Map<string, StorageVolume>();
  for (const vol of incoming) {
    byId.set(vol.id, vol);
  }
  for (const vol of current) {
    if (
      vol.role === "data" &&
      !vol.attachment &&
      !byId.has(vol.id) &&
      vol.organizationId === MOCK_ORGANIZATION.id
    ) {
      byId.set(vol.id, vol);
    }
  }
  for (const vol of current) {
    const merged = byId.get(vol.id);
    if (
      merged &&
      (vol.status === "creating" ||
        vol.status === "resizing" ||
        vol.status === "deleting" ||
        vol.status === "attaching" ||
        vol.status === "detaching")
    ) {
      byId.set(vol.id, {
        ...merged,
        status: vol.status,
        sizeGb: vol.sizeGb,
        attachment: vol.attachment ?? merged.attachment,
        description: vol.description ?? merged.description,
        updatedAt: vol.updatedAt,
      });
    } else if (!merged && vol.organizationId === MOCK_ORGANIZATION.id) {
      byId.set(vol.id, vol);
    } else if (merged && vol.description && !merged.description) {
      byId.set(vol.id, { ...merged, description: vol.description });
    }
  }
  return Array.from(byId.values());
}

export function readGpuInstancesFromStorage(): GpuInstanceRecord[] {
  return readJsonStorage<GpuInstanceRecord[]>(STORAGE_KEYS.instances, []);
}

export function writeGpuInstancesToStorage(instances: GpuInstanceRecord[]): void {
  writeJsonStorage(STORAGE_KEYS.instances, instances, { notify: true });
}