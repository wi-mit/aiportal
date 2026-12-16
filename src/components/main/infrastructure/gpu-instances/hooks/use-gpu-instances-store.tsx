"use client";

import {
  DEFAULT_SECURITY_GROUPS,
  DEFAULT_SSH_KEYS,
  MOCK_ORGANIZATION,
} from "../mock/catalog";
import { getOffering } from "../lib/compatibility";
import {
  appendActivityToRecord,
  createTelemetrySnapshot,
  mapAdditionalVolumes,
  migrateGpuInstanceRecord,
  seedInitialActivity,
} from "../lib/instance-record";
import { recalculateEndpointStatuses } from "../lib/instance-endpoints";
import { refreshTelemetrySnapshot } from "../lib/instance-telemetry";
import { SEED_GPU_INSTANCES } from "../mock/seed-instances";
import type { GpuInstanceFormSchema } from "../lib/schema";
import type {
  AttachedVolumeRecord,
  GpuInstanceRecord,
  InstanceActivityEvent,
  InstanceEndpointRecord,
  InstanceLifecycleStatus,
  SecurityGroupOption,
  SshKeyOption,
} from "../mock/types";
import { migrateInstanceCatalogRefs } from "../lib/instance-catalog-migration";
import {
  resolveProvisioningStageMs,
  type ProvisioningDemoPace,
} from "../lib/provisioning-demo-timing";
import { readJsonStorage, STORAGE_KEYS, writeJsonStorage } from "../lib/storage";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

function generateInstanceId() {
  return `gpu-inst-${Date.now().toString(36)}`;
}

function mockPrivateIp() {
  return `10.24.${Math.floor(Math.random() * 200) + 1}.${Math.floor(Math.random() * 200) + 10}`;
}

interface GpuInstancesContextValue {
  instances: GpuInstanceRecord[];
  sshKeys: SshKeyOption[];
  securityGroups: SecurityGroupOption[];
  hydrated: boolean;
  refreshFromStorage: () => void;
  addInstance: (
    form: GpuInstanceFormSchema,
    options?: { provisioningPace?: ProvisioningDemoPace },
  ) => GpuInstanceRecord;
  getInstance: (id: string) => GpuInstanceRecord | undefined;
  updateInstanceStatus: (
    id: string,
    status: InstanceLifecycleStatus,
    patch?: Partial<GpuInstanceRecord>,
  ) => void;
  deleteInstance: (id: string) => void;
  addSshKey: (key: SshKeyOption) => void;
  addSecurityGroup: (group: SecurityGroupOption) => void;
  setProvisioningState: (
    id: string,
    state: NonNullable<GpuInstanceRecord["provisioning"]>,
  ) => void;
  updateInstance: (
    id: string,
    updater: (record: GpuInstanceRecord) => GpuInstanceRecord,
  ) => void;
  recordActivity: (
    id: string,
    event: Omit<InstanceActivityEvent, "id" | "timestamp" | "initiator"> & {
      timestamp?: string;
      initiator?: string;
    },
  ) => void;
  refreshInstanceTelemetry: (id: string) => void;
  setDisplayName: (id: string, displayName: string) => void;
  addRuntimeVolume: (id: string, volume: AttachedVolumeRecord) => void;
  detachRuntimeVolume: (id: string, volumeId: string) => void;
  resizeBootDisk: (id: string, sizeGb: number) => void;
  upsertEndpoint: (id: string, endpoint: InstanceEndpointRecord) => void;
  removeEndpoint: (id: string, endpointId: string) => void;
  patchInstanceForm: (id: string, patch: Partial<GpuInstanceFormSchema>) => void;
}

const GpuInstancesContext = createContext<GpuInstancesContextValue | null>(null);

function migrateRecordList(rows: GpuInstanceRecord[]): GpuInstanceRecord[] {
  return rows.map((row) => {
    const offering = getOffering(row.form.gpuOfferingId);
    const profile = offering?.supportedComputeProfiles.find(
      (p) => p.id === row.form.computeProfileId,
    );
    const vram = (offering?.vramGb ?? 48) * (row.form.gpuQuantity || 1);
    const ram = profile?.ramGb ?? 64;
    return migrateGpuInstanceRecord(row, vram, ram);
  });
}

function loadInstances(): GpuInstanceRecord[] {
  const stored = readJsonStorage<GpuInstanceRecord[] | null>(STORAGE_KEYS.instances, null);
  const base = stored?.length ? stored : SEED_GPU_INSTANCES;
  let catalogChanged = false;
  const catalogMigrated = base.map((row) => {
    const { record, changed } = migrateInstanceCatalogRefs(row);
    if (changed) {
      catalogChanged = true;
    }
    return record;
  });
  const rows = migrateRecordList(catalogMigrated);
  if (stored?.length && catalogChanged) {
    persistInstances(rows);
  }
  return rows;
}

function persistInstances(next: GpuInstanceRecord[]) {
  writeJsonStorage(STORAGE_KEYS.instances, next);
}

function migrateSecurityGroups(loaded: SecurityGroupOption[]): SecurityGroupOption[] {
  const defaultsById = new Map(DEFAULT_SECURITY_GROUPS.map((g) => [g.id, g]));
  const mergedById = new Map<string, SecurityGroupOption>(
    DEFAULT_SECURITY_GROUPS.map((g) => [g.id, g]),
  );

  for (const group of loaded) {
    const defaults = defaultsById.get(group.id);
    const inboundRules =
      group.inboundRules?.length ? group.inboundRules : (defaults?.inboundRules ?? []);
    mergedById.set(group.id, {
      organizationId: group.organizationId ?? defaults?.organizationId ?? MOCK_ORGANIZATION.id,
      networkId: group.networkId ?? defaults?.networkId ?? "*",
      isPlatformManaged: group.isPlatformManaged ?? defaults?.isPlatformManaged ?? false,
      editable: group.editable ?? defaults?.editable ?? true,
      inboundRules,
      outboundSummary: group.outboundSummary ?? defaults?.outboundSummary,
      id: group.id,
      name: group.name ?? defaults?.name ?? group.id,
      description: group.description ?? defaults?.description ?? "",
    });
  }

  return Array.from(mergedById.values());
}

function migrateSshKeys(loaded: SshKeyOption[]): SshKeyOption[] {
  return loaded.map((key) => ({
    organizationId: key.organizationId ?? MOCK_ORGANIZATION.id,
    keyType: key.keyType,
    fingerprint: key.fingerprint,
    createdAt: key.createdAt,
    description: key.description,
    id: key.id,
    name: key.name,
    publicKey: key.publicKey,
  }));
}

export function GpuInstancesProvider({ children }: { children: ReactNode }) {
  const [instances, setInstances] = useState<GpuInstanceRecord[]>(SEED_GPU_INSTANCES);
  const [sshKeys, setSshKeys] = useState<SshKeyOption[]>(DEFAULT_SSH_KEYS);
  const [securityGroups, setSecurityGroups] =
    useState<SecurityGroupOption[]>(DEFAULT_SECURITY_GROUPS);
  const [hydrated, setHydrated] = useState(false);

  const refreshFromStorage = useCallback(() => {
    setInstances(loadInstances());
    setSshKeys(
      migrateSshKeys(
        readJsonStorage<SshKeyOption[]>(STORAGE_KEYS.sshKeys, DEFAULT_SSH_KEYS),
      ),
    );
    setSecurityGroups(
      migrateSecurityGroups(
        readJsonStorage<SecurityGroupOption[]>(
          STORAGE_KEYS.securityGroups,
          DEFAULT_SECURITY_GROUPS,
        ),
      ),
    );
  }, []);

  useEffect(() => {
    const loadedInstances = loadInstances();
    const loadedKeys = migrateSshKeys(
      readJsonStorage<SshKeyOption[]>(STORAGE_KEYS.sshKeys, DEFAULT_SSH_KEYS),
    );
    const loadedGroups = migrateSecurityGroups(
      readJsonStorage<SecurityGroupOption[]>(
        STORAGE_KEYS.securityGroups,
        DEFAULT_SECURITY_GROUPS,
      ),
    );

    setInstances(loadedInstances);
    setSshKeys(loadedKeys);
    setSecurityGroups(loadedGroups);

    if (!readJsonStorage<GpuInstanceRecord[] | null>(STORAGE_KEYS.instances, null)?.length) {
      writeJsonStorage(STORAGE_KEYS.instances, loadedInstances);
      writeJsonStorage(STORAGE_KEYS.sshKeys, loadedKeys);
      writeJsonStorage(STORAGE_KEYS.securityGroups, loadedGroups);
    }

    setHydrated(true);

    const onCrossTabStorage = (event: StorageEvent) => {
      if (!event.key || !event.key.startsWith("gpu-instances:")) {
        return;
      }
      refreshFromStorage();
    };
    window.addEventListener("storage", onCrossTabStorage);
    return () => {
      window.removeEventListener("storage", onCrossTabStorage);
    };
  }, [refreshFromStorage]);

  const addInstance = useCallback(
    (
      form: GpuInstanceFormSchema,
      options?: { provisioningPace?: ProvisioningDemoPace },
    ) => {
    const offering = getOffering(form.gpuOfferingId);
    const profile = offering?.supportedComputeProfiles.find(
      (p) => p.id === form.computeProfileId,
    );
    const vram = (offering?.vramGb ?? 48) * (form.gpuQuantity || 1);
    const ram = profile?.ramGb ?? 64;
    const createdAt = new Date().toISOString();
    const id = generateInstanceId();
    const pace = options?.provisioningPace ?? "standard";
    const stageMs = resolveProvisioningStageMs(pace);
    let record: GpuInstanceRecord = {
      id,
      createdAt,
      updatedAt: createdAt,
      status: "provisioning",
      form,
      provisioning: { stageIndex: 0, failed: false, stageMs, demoPace: pace },
      runtimeVolumes: mapAdditionalVolumes(form),
      telemetry: createTelemetrySnapshot(id, vram, ram),
    };
    record = migrateGpuInstanceRecord(record, vram, ram);
    record = { ...record, activity: seedInitialActivity(record) };
    setInstances((prev) => {
      const next = [record, ...prev];
      persistInstances(next);
      return next;
    });
    writeJsonStorage(`${STORAGE_KEYS.provisioningPrefix}${record.id}`, record.provisioning);
    return record;
  },
    [],
  );

  const getInstance = useCallback(
    (id: string) => instances.find((i) => i.id === id),
    [instances],
  );

  const updateInstanceStatus = useCallback(
    (
      id: string,
      status: InstanceLifecycleStatus,
      patch?: Partial<GpuInstanceRecord>,
    ) => {
      setInstances((prev) => {
        const next = prev.map((item) =>
          item.id === id
            ? {
                ...item,
                status,
                ...patch,
                privateIp: patch?.privateIp ?? item.privateIp ?? mockPrivateIp(),
              }
            : item,
        );
        persistInstances(next);
        return next;
      });
    },
    [],
  );

  const updateInstance = useCallback(
    (id: string, updater: (record: GpuInstanceRecord) => GpuInstanceRecord) => {
      setInstances((prev) => {
        const next = prev.map((item) => {
          if (item.id !== id) {
            return item;
          }
          const updated = updater(item);
          return migrateGpuInstanceRecord(
            {
              ...updated,
              endpoints: recalculateEndpointStatuses(updated),
            },
            (getOffering(item.form.gpuOfferingId)?.vramGb ?? 48) *
              (item.form.gpuQuantity || 1),
            getOffering(item.form.gpuOfferingId)?.supportedComputeProfiles.find(
              (p) => p.id === item.form.computeProfileId,
            )?.ramGb ?? 64,
          );
        });
        persistInstances(next);
        return next;
      });
    },
    [],
  );

  const recordActivity = useCallback(
    (
      id: string,
      event: Omit<InstanceActivityEvent, "id" | "timestamp" | "initiator"> & {
        timestamp?: string;
        initiator?: string;
      },
    ) => {
      updateInstance(id, (record) => appendActivityToRecord(record, event));
    },
    [updateInstance],
  );

  const refreshInstanceTelemetry = useCallback(
    (id: string) => {
      updateInstance(id, (record) => {
        const telemetry = record.telemetry ?? createTelemetrySnapshot(record.id, 48, 64);
        return {
          ...record,
          telemetry: refreshTelemetrySnapshot(telemetry, record.status),
        };
      });
    },
    [updateInstance],
  );

  const setDisplayName = useCallback(
    (id: string, displayName: string) => {
      updateInstance(id, (record) => ({
        ...record,
        form: { ...record.form, displayName },
      }));
      recordActivity(id, {
        category: "system",
        title: "Display name updated",
        description: displayName.trim() || "—",
        status: "success",
      });
    },
    [recordActivity, updateInstance],
  );

  const addRuntimeVolume = useCallback(
    (id: string, volume: AttachedVolumeRecord) => {
      updateInstance(id, (record) => ({
        ...record,
        runtimeVolumes: [...(record.runtimeVolumes ?? []), volume],
      }));
      recordActivity(id, {
        category: "storage",
        title: "Volume attached",
        description: `${volume.name} (${volume.sizeGb} GB)`,
        status: "success",
      });
    },
    [recordActivity, updateInstance],
  );

  const detachRuntimeVolume = useCallback(
    (id: string, volumeId: string) => {
      updateInstance(id, (record) => ({
        ...record,
        runtimeVolumes: (record.runtimeVolumes ?? []).map((v) =>
          v.id === volumeId ? { ...v, attachmentStatus: "detached" as const } : v,
        ),
      }));
      recordActivity(id, {
        category: "storage",
        title: "Volume detached",
        status: "info",
      });
    },
    [recordActivity, updateInstance],
  );

  const resizeBootDisk = useCallback(
    (id: string, sizeGb: number) => {
      updateInstance(id, (record) => ({
        ...record,
        form: { ...record.form, bootDiskSizeGb: sizeGb },
      }));
      recordActivity(id, {
        category: "storage",
        title: "Boot disk resized",
        description: `New capacity: ${sizeGb} GB`,
        status: "success",
      });
    },
    [recordActivity, updateInstance],
  );

  const upsertEndpoint = useCallback(
    (id: string, endpoint: InstanceEndpointRecord) => {
      updateInstance(id, (record) => {
        const list = record.endpoints ?? [];
        const idx = list.findIndex((e) => e.id === endpoint.id);
        const endpoints =
          idx >= 0 ? list.map((e, i) => (i === idx ? endpoint : e)) : [...list, endpoint];
        return { ...record, endpoints };
      });
      recordActivity(id, {
        category: "endpoints",
        title: "Endpoint updated",
        description: endpoint.hostname,
        status: "success",
      });
    },
    [recordActivity, updateInstance],
  );

  const removeEndpoint = useCallback(
    (id: string, endpointId: string) => {
      updateInstance(id, (record) => ({
        ...record,
        endpoints: (record.endpoints ?? []).filter((e) => e.id !== endpointId),
      }));
      recordActivity(id, {
        category: "endpoints",
        title: "Endpoint removed",
        status: "warning",
      });
    },
    [recordActivity, updateInstance],
  );

  const patchInstanceForm = useCallback(
    (id: string, patch: Partial<GpuInstanceFormSchema>) => {
      updateInstance(id, (record) => ({
        ...record,
        form: { ...record.form, ...patch },
      }));
    },
    [updateInstance],
  );

  const deleteInstance = useCallback((id: string) => {
    setInstances((prev) => {
      const next = prev.filter((i) => i.id !== id);
      persistInstances(next);
      return next;
    });
  }, []);

  const addSshKey = useCallback((key: SshKeyOption) => {
    setSshKeys((prev) => {
      const next = [...prev, key];
      writeJsonStorage(STORAGE_KEYS.sshKeys, next);
      return next;
    });
  }, []);

  const addSecurityGroup = useCallback((group: SecurityGroupOption) => {
    setSecurityGroups((prev) => {
      const next = [...prev, group];
      writeJsonStorage(STORAGE_KEYS.securityGroups, next);
      return next;
    });
  }, []);

  const setProvisioningState = useCallback(
    (id: string, state: NonNullable<GpuInstanceRecord["provisioning"]>) => {
      setInstances((prev) => {
        const next = prev.map((item) =>
          item.id === id ? { ...item, provisioning: state } : item,
        );
        persistInstances(next);
        return next;
      });
      writeJsonStorage(`${STORAGE_KEYS.provisioningPrefix}${id}`, state);
    },
    [],
  );

  const value = useMemo(
    () => ({
      instances,
      sshKeys,
      securityGroups,
      hydrated,
      refreshFromStorage,
      addInstance,
      getInstance,
      updateInstanceStatus,
      deleteInstance,
      addSshKey,
      addSecurityGroup,
      setProvisioningState,
      updateInstance,
      recordActivity,
      refreshInstanceTelemetry,
      setDisplayName,
      addRuntimeVolume,
      detachRuntimeVolume,
      resizeBootDisk,
      upsertEndpoint,
      removeEndpoint,
      patchInstanceForm,
    }),
    [
      instances,
      sshKeys,
      securityGroups,
      hydrated,
      refreshFromStorage,
      addInstance,
      getInstance,
      updateInstanceStatus,
      deleteInstance,
      addSshKey,
      addSecurityGroup,
      setProvisioningState,
      updateInstance,
      recordActivity,
      refreshInstanceTelemetry,
      setDisplayName,
      addRuntimeVolume,
      detachRuntimeVolume,
      resizeBootDisk,
      upsertEndpoint,
      removeEndpoint,
      patchInstanceForm,
    ],
  );

  return (
    <GpuInstancesContext.Provider value={value}>{children}</GpuInstancesContext.Provider>
  );
}

export function useGpuInstancesStore() {
  const ctx = useContext(GpuInstancesContext);
  if (!ctx) {
    throw new Error("useGpuInstancesStore must be used within GpuInstancesProvider");
  }
  return ctx;
}
