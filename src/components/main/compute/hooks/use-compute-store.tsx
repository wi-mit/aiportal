"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type {
  ComputeActivityEvent,
  ComputeInstanceConfiguration,
  ComputeInstanceRecord,
} from "../mock/types";
import { SEED_COMPUTE_INSTANCES } from "../mock/seed-instances";
import {
  appendComputeActivity,
  buildComputeInstanceFromForm,
  initialProvisioningState,
} from "../lib/instance-record";
import { hasPlacementEarlyAccessSelection } from "../lib/placement-early-access";
import type { ComputeInstanceFormValues } from "../lib/schema";
import { COMPUTE_STORAGE_KEYS, readJsonStorage, writeJsonStorage } from "../lib/storage";
import type { ProvisioningDemoPace } from "@/lib/provisioning-demo-timing";
import { getComputeShape } from "../catalog/compute-shapes";
import {
  createComputeTelemetrySnapshot,
  estimateGpuVramTotalGb,
  refreshTelemetrySnapshot,
} from "../lib/instance-telemetry";
import { normalizeRafayInstanceDisplayName } from "@/lib/rafay/mappers/compute-instance";
import { migrateComputeInstancesList } from "../lib/migrate-compute-persistence";
import { resolveComputeProvisioningStageMs } from "../lib/provisioning-demo-timing";
import type { ComputeLifecycleStatus, ComputeProvisioningState } from "../mock/types";

function generateComputeId() {
  return `cmp-inst-${Date.now().toString(36)}`;
}

function generateConfigurationId() {
  return `cmp-cfg-${Date.now().toString(36)}`;
}

type LegacyComputeProvisioning = {
  startedAt?: string;
  currentStage?: string;
};

function migrateProvisioning(
  provisioning: ComputeInstanceRecord["provisioning"] | LegacyComputeProvisioning,
): ComputeProvisioningState | undefined {
  if (!provisioning) {
    return undefined;
  }
  if ("stageIndex" in provisioning) {
    return provisioning as ComputeProvisioningState;
  }
  if ("currentStage" in provisioning) {
    const legacy = provisioning as LegacyComputeProvisioning;
    return {
      stageIndex: 0,
      failed: false,
      startedAt: legacy.startedAt,
    };
  }
  return undefined;
}

function migrateInstance(row: ComputeInstanceRecord): {
  row: ComputeInstanceRecord;
  changed: boolean;
} {
  let next = row;
  let changed = false;
  const instanceName = normalizeRafayInstanceDisplayName(row.form.instanceName);
  if (instanceName !== row.form.instanceName) {
    next = { ...next, form: { ...next.form, instanceName } };
    changed = true;
  }
  const provisioning = migrateProvisioning(next.provisioning);
  if (provisioning !== next.provisioning) {
    next = { ...next, provisioning };
    changed = true;
  }
  return { row: next, changed };
}

function rekeyComputeProvisioningStorage(idMap: Map<string, string>) {
  if (typeof window === "undefined" || idMap.size === 0) {
    return;
  }
  for (const [oldId, newId] of idMap) {
    const oldKey = `${COMPUTE_STORAGE_KEYS.provisioningPrefix}${oldId}`;
    const newKey = `${COMPUTE_STORAGE_KEYS.provisioningPrefix}${newId}`;
    const payload = readJsonStorage<unknown | null>(oldKey, null);
    if (payload != null) {
      writeJsonStorage(newKey, payload);
      window.localStorage.removeItem(oldKey);
    }
  }
}

function loadInstances(): ComputeInstanceRecord[] {
  const stored = readJsonStorage<ComputeInstanceRecord[] | null>(
    COMPUTE_STORAGE_KEYS.instances,
    null,
  );
  const base = stored?.length
    ? stored.map((row) => migrateInstance(row).row)
    : SEED_COMPUTE_INSTANCES;
  const { records, changed: catalogChanged, idMap } = migrateComputeInstancesList(base);
  let instanceMigration = false;
  const rows = records.map((record) => {
    const { row, changed } = migrateInstance(record);
    if (changed) {
      instanceMigration = true;
    }
    return row;
  });
  if ((catalogChanged || instanceMigration) && stored?.length) {
    rekeyComputeProvisioningStorage(idMap);
    persistInstances(rows);
  }
  return rows;
}

function loadConfigurations(): ComputeInstanceConfiguration[] {
  return (
    readJsonStorage<ComputeInstanceConfiguration[]>(
      COMPUTE_STORAGE_KEYS.configurations,
      [],
    ) ?? []
  );
}

function persistInstances(rows: ComputeInstanceRecord[]) {
  writeJsonStorage(COMPUTE_STORAGE_KEYS.instances, rows);
}

function persistConfigurations(rows: ComputeInstanceConfiguration[]) {
  writeJsonStorage(COMPUTE_STORAGE_KEYS.configurations, rows);
}

interface ComputeStoreValue {
  instances: ComputeInstanceRecord[];
  configurations: ComputeInstanceConfiguration[];
  hydrated: boolean;
  refreshFromStorage: () => void;
  getInstance: (id: string) => ComputeInstanceRecord | undefined;
  createInstance: (
    form: ComputeInstanceFormValues,
    options?: { provisioningPace?: ProvisioningDemoPace },
  ) => ComputeInstanceRecord;
  updateInstance: (
    id: string,
    updater: (row: ComputeInstanceRecord) => ComputeInstanceRecord,
  ) => void;
  applyMaintenance: (
    id: string,
    patch: Partial<ComputeInstanceFormValues>,
  ) => void;
  startInstance: (id: string) => void;
  stopInstance: (id: string) => void;
  restartInstance: (id: string) => Promise<void>;
  deleteInstance: (id: string) => void;
  updateInstanceStatus: (
    id: string,
    status: ComputeLifecycleStatus,
    patch?: Partial<ComputeInstanceRecord>,
  ) => void;
  setProvisioningState: (
    id: string,
    state: NonNullable<ComputeInstanceRecord["provisioning"]>,
  ) => void;
  recordActivity: (
    id: string,
    event: Omit<ComputeActivityEvent, "id" | "timestamp" | "initiator"> & {
      timestamp?: string;
      initiator?: string;
    },
  ) => void;
  refreshInstanceTelemetry: (id: string) => void;
  createConfiguration: (input: {
    name: string;
    description?: string;
    compartmentId: string;
    savedForm: ComputeInstanceConfiguration["savedForm"];
  }) => ComputeInstanceConfiguration;
  updateConfiguration: (
    id: string,
    patch: Partial<Pick<ComputeInstanceConfiguration, "name" | "description" | "savedForm">>,
  ) => void;
  duplicateConfiguration: (id: string, newName: string) => ComputeInstanceConfiguration | null;
  deleteConfiguration: (id: string) => void;
  getConfiguration: (id: string) => ComputeInstanceConfiguration | undefined;
  createConfigurationFromInstance: (
    instanceId: string,
    name: string,
  ) => ComputeInstanceConfiguration | null;
}

const ComputeStoreContext = createContext<ComputeStoreValue | null>(null);

function getRafayMeta(row: ComputeInstanceRecord | undefined) {
  if (!row) return { projectId: undefined, projectName: undefined, clusterName: undefined };
  const projectId = row.tags?.find((t) => t.key === "rafay_project_id")?.value;
  const projectName = row.form.compartmentId;
  const clusterName = row.form.instanceName;
  return { projectId, projectName, clusterName };
}

export function ComputeInstancesProvider({ children }: { children: ReactNode }) {
  const [instances, setInstances] = useState<ComputeInstanceRecord[]>(SEED_COMPUTE_INSTANCES);
  const [configurations, setConfigurations] = useState<ComputeInstanceConfiguration[]>([]);
  const [hydrated, setHydrated] = useState(false);

  const syncFromRafay = useCallback(async () => {
    try {
      const response = await fetch("/api/rafay/compute/instances", { cache: "no-store" });
      if (!response.ok) return;
      const payload = (await response.json()) as {
        ok?: boolean;
        instances?: ComputeInstanceRecord[];
      };
      if (!payload.ok || !Array.isArray(payload.instances)) {
        return;
      }
      setInstances(payload.instances);
      persistInstances(payload.instances);
    } catch {
      // Keep local instances when Rafay is unreachable or not configured.
    }
  }, []);

  useEffect(() => {
    setInstances(loadInstances());
    setConfigurations(loadConfigurations());
    setHydrated(true);
    void syncFromRafay();
    const onDemoReset = () => {
      setInstances(loadInstances());
      setConfigurations(loadConfigurations());
      void syncFromRafay();
    };
    window.addEventListener("portal-demo-storage-reset", onDemoReset);
    const onStorage = (event: StorageEvent) => {
      if (event.key === COMPUTE_STORAGE_KEYS.instances) {
        setInstances(loadInstances());
      }
    };
    const onCustom = (event: Event) => {
      const detail = (event as CustomEvent<string>).detail;
      if (detail === COMPUTE_STORAGE_KEYS.instances) {
        setInstances(loadInstances());
      }
    };
    window.addEventListener("storage", onStorage);
    window.addEventListener("compute-instances-storage", onCustom);
    return () => {
      window.removeEventListener("portal-demo-storage-reset", onDemoReset);
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("compute-instances-storage", onCustom);
    };
  }, [syncFromRafay]);

  const refreshFromStorage = useCallback(() => {
    setInstances(loadInstances());
    setConfigurations(loadConfigurations());
    void syncFromRafay();
  }, [syncFromRafay]);

  const getInstance = useCallback(
    (id: string) => instances.find((i) => i.id === id),
    [instances],
  );

  const createInstance = useCallback(
    (
      form: ComputeInstanceFormValues,
      options?: { provisioningPace?: ProvisioningDemoPace },
    ) => {
      const id = generateComputeId();
      const pace = options?.provisioningPace ?? "standard";
      const stageMs = resolveComputeProvisioningStageMs(pace);
      const record = buildComputeInstanceFromForm(id, form, {
        sourceConfigurationId: form.templateConfigurationId,
      });
      record.provisioning = initialProvisioningState(stageMs, pace);
      setInstances((prev) => {
        const next = [record, ...prev];
        persistInstances(next);
        return next;
      });
      writeJsonStorage(`${COMPUTE_STORAGE_KEYS.provisioningPrefix}${id}`, record.provisioning);

      // Persist creation to Rafay API in the background and refresh list
      void fetch("/api/rafay/compute/instances", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.instanceName,
          projectName: form.compartmentId,
          description: `GPU Instance (${form.shapeId})`,
        }),
      })
        .then((res) => (res.ok ? syncFromRafay() : undefined))
        .catch(() => undefined);

      return record;
    },
    [syncFromRafay],
  );

  const updateInstance = useCallback(
    (id: string, updater: (row: ComputeInstanceRecord) => ComputeInstanceRecord) => {
      setInstances((prev) => {
        const next = prev.map((row) => (row.id === id ? updater(row) : row));
        persistInstances(next);
        return next;
      });
    },
    [],
  );

  const applyMaintenance = useCallback(
    (id: string, patch: Partial<ComputeInstanceFormValues>) => {
      updateInstance(id, (row) => {
        const merged = { ...row.form, ...patch };
        const shapeLocked = row.form.shapeId;
        const bootLocked = row.form.bootVolumeSizeGb;
        merged.shapeId = shapeLocked;
        merged.bootVolumeSizeGb = bootLocked;
        const updated: ComputeInstanceRecord = {
          ...row,
          form: merged,
          tags: merged.tags.map((t) => ({ ...t })),
          nfsMounts: merged.nfsMounts.map((m) => ({ ...m })),
          placementPreferences: hasPlacementEarlyAccessSelection(merged)
            ? merged.placementPreferences.map((p) => ({ ...p }))
            : [],
          network: {
            ...row.network,
            nsgIds: merged.nsgIds,
            privateDnsEnabled: merged.privateDnsEnabled,
            fqdn: merged.fqdn || undefined,
            vpcId: merged.vpcId,
            subnetId: merged.subnetId,
          },
          updatedAt: new Date().toISOString(),
        };
        return appendComputeActivity(updated, {
          type: "maintenance",
          summary: "Maintenance changes applied",
          detail: "Shape and boot volume size were not modified.",
        });
      });
    },
    [updateInstance],
  );

  const startInstance = useCallback(
    (id: string) => {
      let target: ComputeInstanceRecord | undefined;
      updateInstance(id, (row) => {
        if (row.lifecycleStatus !== "STOPPED") {
          return row;
        }
        target = row;
        return appendComputeActivity(
          { ...row, lifecycleStatus: "RUNNING" },
          { type: "lifecycle", summary: "Instance started (Rafay resume)" },
        );
      });
      if (target && id.startsWith("rafay-")) {
        const meta = getRafayMeta(target);
        void fetch(`/api/rafay/compute/instances/${encodeURIComponent(id)}/actions`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "start", ...meta }),
        }).catch(() => undefined);
      }
    },
    [updateInstance],
  );

  const stopInstance = useCallback(
    (id: string) => {
      let target: ComputeInstanceRecord | undefined;
      updateInstance(id, (row) => {
        if (row.lifecycleStatus !== "RUNNING") {
          return row;
        }
        target = row;
        return appendComputeActivity(
          { ...row, lifecycleStatus: "STOPPED" },
          { type: "lifecycle", summary: "Instance stopped (Rafay pause)" },
        );
      });
      if (target && id.startsWith("rafay-")) {
        const meta = getRafayMeta(target);
        void fetch(`/api/rafay/compute/instances/${encodeURIComponent(id)}/actions`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "stop", ...meta }),
        }).catch(() => undefined);
      }
    },
    [updateInstance],
  );

  const restartInstance = useCallback(
    async (id: string) => {
      let allowed = false;
      let target: ComputeInstanceRecord | undefined;
      updateInstance(id, (current) => {
        if (current.lifecycleStatus !== "RUNNING") {
          return current;
        }
        allowed = true;
        target = current;
        return {
          ...current,
          lifecycleStatus: "RESTARTING",
          updatedAt: new Date().toISOString(),
        };
      });
      if (!allowed) {
        return;
      }
      if (target && id.startsWith("rafay-")) {
        const meta = getRafayMeta(target);
        await fetch(`/api/rafay/compute/instances/${encodeURIComponent(id)}/actions`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "restart", ...meta }),
        }).catch(() => undefined);
      } else {
        await new Promise((resolve) => window.setTimeout(resolve, 900));
      }
      updateInstance(id, (current) =>
        appendComputeActivity(
          { ...current, lifecycleStatus: "RUNNING" },
          { type: "lifecycle", summary: "Instance restarted (Rafay reset)" },
        ),
      );
    },
    [updateInstance],
  );

  const deleteInstance = useCallback(
    (id: string) => {
      let target: ComputeInstanceRecord | undefined;
      setInstances((prev) => {
        target = prev.find((i) => i.id === id);
        const next = prev.filter((i) => i.id !== id);
        persistInstances(next);
        return next;
      });
      if (id.startsWith("rafay-")) {
        const meta = getRafayMeta(target);
        const qs = meta.projectId ? `?projectId=${encodeURIComponent(meta.projectId)}` : "";
        void fetch(`/api/rafay/compute/instances/${encodeURIComponent(id)}${qs}`, {
          method: "DELETE",
        }).catch(() => undefined);
      }
    },
    [],
  );

  const updateInstanceStatus = useCallback(
    (
      id: string,
      status: ComputeLifecycleStatus,
      patch?: Partial<ComputeInstanceRecord>,
    ) => {
      setInstances((prev) => {
        const next = prev.map((item) =>
          item.id === id
            ? {
                ...item,
                lifecycleStatus: status,
                ...patch,
                updatedAt: new Date().toISOString(),
              }
            : item,
        );
        persistInstances(next);
        return next;
      });
    },
    [],
  );

  const setProvisioningState = useCallback(
    (id: string, state: NonNullable<ComputeInstanceRecord["provisioning"]>) => {
      setInstances((prev) => {
        const next = prev.map((item) =>
          item.id === id ? { ...item, provisioning: state } : item,
        );
        persistInstances(next);
        return next;
      });
      writeJsonStorage(`${COMPUTE_STORAGE_KEYS.provisioningPrefix}${id}`, state);
    },
    [],
  );

  const recordActivity = useCallback(
    (
      id: string,
      event: Omit<ComputeActivityEvent, "id" | "timestamp" | "initiator"> & {
        timestamp?: string;
        initiator?: string;
      },
    ) => {
      updateInstance(id, (row) => appendComputeActivity(row, event));
    },
    [updateInstance],
  );

  const refreshInstanceTelemetry = useCallback(
    (id: string) => {
      updateInstance(id, (row) => {
        const shape = getComputeShape(row.form.shapeId);
        const vramTotal = estimateGpuVramTotalGb(shape);
        const ramTotal = shape?.memoryGB ?? 64;
        const telemetry =
          row.telemetry ??
          createComputeTelemetrySnapshot(id, vramTotal, ramTotal);
        return {
          ...row,
          telemetry: refreshTelemetrySnapshot(telemetry, row.lifecycleStatus),
        };
      });
    },
    [updateInstance],
  );

  const createConfiguration = useCallback(
    (input: {
      name: string;
      description?: string;
      compartmentId: string;
      savedForm: ComputeInstanceConfiguration["savedForm"];
    }) => {
      const ts = new Date().toISOString();
      const record: ComputeInstanceConfiguration = {
        id: generateConfigurationId(),
        organizationId: "org-gitex-001",
        name: input.name,
        description: input.description,
        compartmentId: input.compartmentId,
        savedForm: input.savedForm,
        revision: 1,
        createdAt: ts,
        updatedAt: ts,
      };
      setConfigurations((prev) => {
        const next = [record, ...prev];
        persistConfigurations(next);
        return next;
      });
      return record;
    },
    [],
  );

  const updateConfiguration = useCallback(
    (
      id: string,
      patch: Partial<Pick<ComputeInstanceConfiguration, "name" | "description" | "savedForm">>,
    ) => {
      setConfigurations((prev) => {
        const next = prev.map((row) =>
          row.id === id
            ? {
                ...row,
                ...patch,
                revision: row.revision + 1,
                updatedAt: new Date().toISOString(),
              }
            : row,
        );
        persistConfigurations(next);
        return next;
      });
    },
    [],
  );

  const duplicateConfiguration = useCallback(
    (id: string, newName: string) => {
      const source = configurations.find((c) => c.id === id);
      if (!source) {
        return null;
      }
      return createConfiguration({
        name: newName,
        description: source.description,
        compartmentId: source.compartmentId,
        savedForm: { ...source.savedForm },
      });
    },
    [configurations, createConfiguration],
  );

  const deleteConfiguration = useCallback((id: string) => {
    setConfigurations((prev) => {
      const next = prev.filter((c) => c.id !== id);
      persistConfigurations(next);
      return next;
    });
  }, []);

  const getConfiguration = useCallback(
    (id: string) => configurations.find((c) => c.id === id),
    [configurations],
  );

  const createConfigurationFromInstance = useCallback(
    (instanceId: string, name: string) => {
      const instance = instances.find((i) => i.id === instanceId);
      if (!instance) {
        return null;
      }
      const { instanceName, templateConfigurationId: _templateId, ...savedForm } =
        instance.form;
      return createConfiguration({
        name,
        description: `Template created from instance ${instanceName} (${instance.id}).`,
        compartmentId: instance.form.compartmentId,
        savedForm: {
          ...savedForm,
          templateInstanceNameHint: instanceName,
        },
      });
    },
    [createConfiguration, instances],
  );

  const value = useMemo(
    () => ({
      instances,
      configurations,
      hydrated,
      refreshFromStorage,
      getInstance,
      createInstance,
      updateInstance,
      applyMaintenance,
      startInstance,
      stopInstance,
      restartInstance,
      deleteInstance,
      updateInstanceStatus,
      setProvisioningState,
      recordActivity,
      refreshInstanceTelemetry,
      createConfiguration,
      updateConfiguration,
      duplicateConfiguration,
      deleteConfiguration,
      getConfiguration,
      createConfigurationFromInstance,
    }),
    [
      instances,
      configurations,
      hydrated,
      refreshFromStorage,
      getInstance,
      createInstance,
      updateInstance,
      applyMaintenance,
      startInstance,
      stopInstance,
      restartInstance,
      deleteInstance,
      updateInstanceStatus,
      setProvisioningState,
      recordActivity,
      refreshInstanceTelemetry,
      createConfiguration,
      updateConfiguration,
      duplicateConfiguration,
      deleteConfiguration,
      getConfiguration,
      createConfigurationFromInstance,
    ],
  );

  return (
    <ComputeStoreContext.Provider value={value}>{children}</ComputeStoreContext.Provider>
  );
}

export function useComputeStore() {
  const ctx = useContext(ComputeStoreContext);
  if (!ctx) {
    throw new Error("useComputeStore must be used within ComputeInstancesProvider");
  }
  return ctx;
}