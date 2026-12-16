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
import { validateComputeCompatibility, validateStorageCompatibility } from "../lib/compatibility";
import { normalizeNotebookRecords } from "../lib/migrate";
import {
  buildNotebookRecord,
  createActivityEvent,
  isoNow,
} from "../lib/records";
import type { NotebookFormValues } from "../lib/schema";
import {
  NOTEBOOK_STORAGE_KEYS,
  readJsonStorage,
  writeJsonStorage,
} from "../lib/storage";
import { SEED_NOTEBOOKS_RAW } from "../mock/seed";
import {
  NOTEBOOK_PROVISIONING_STAGES,
  type NotebookProvisioningState,
  type NotebookRecord,
  type NotebookStatus,
  type WorkspaceReadiness,
} from "../mock/types";
import {
  type ProvisioningDemoPace,
  resolveProvisioningStageMs,
} from "@/lib/provisioning-demo-timing";

const LEGACY_STORAGE_KEY = "ai-models:notebooks";

interface NotebooksContextValue {
  notebooks: NotebookRecord[];
  hydrated: boolean;
  refreshFromStorage: () => void;
  createNotebook: (
    values: NotebookFormValues,
    options?: { provisioningPace?: ProvisioningDemoPace },
  ) => NotebookRecord;
  getNotebook: (id: string) => NotebookRecord | undefined;
  patchNotebook: (id: string, patch: Partial<NotebookRecord>) => void;
  setProvisioningState: (id: string, state: NotebookProvisioningState) => void;
  appendActivity: (
    id: string,
    event: Omit<Parameters<typeof createActivityEvent>[0], never>,
  ) => void;
  updateStatus: (
    id: string,
    status: NotebookStatus,
    extra?: {
      workspaceReadiness?: WorkspaceReadiness;
      provisioning?: NotebookProvisioningState;
    },
  ) => void;
  updateDisplayName: (id: string, displayName: string) => void;
  updateAutoStop: (
    id: string,
    autoStopEnabled: boolean,
    idleTimeoutMinutes: number,
  ) => void;
  deleteNotebook: (id: string) => void;
  isTechnicalNameTaken: (name: string, excludeId?: string) => boolean;
}

const NotebooksContext = createContext<NotebooksContextValue | null>(null);

function loadNotebooks(): NotebookRecord[] {
  const primary = readJsonStorage<unknown>(NOTEBOOK_STORAGE_KEYS.records, null);
  if (primary) {
    return normalizeNotebookRecords(primary);
  }
  const legacy = readJsonStorage<unknown>(LEGACY_STORAGE_KEY, null);
  if (legacy) {
    return normalizeNotebookRecords(legacy);
  }
  return normalizeNotebookRecords(SEED_NOTEBOOKS_RAW);
}

export function NotebooksProvider({ children }: { children: ReactNode }) {
  const [notebooks, setNotebooks] = useState<NotebookRecord[]>(() =>
    normalizeNotebookRecords(SEED_NOTEBOOKS_RAW),
  );
  const [hydrated, setHydrated] = useState(false);

  const refreshFromStorage = useCallback(() => {
    setNotebooks(loadNotebooks());
  }, []);

  useEffect(() => {
    refreshFromStorage();
    setHydrated(true);
  }, [refreshFromStorage]);

  useEffect(() => {
    const onUpdate = (event: Event) => {
      const detail = (event as CustomEvent<{ kind?: string }>).detail;
      if (!detail?.kind || detail.kind === "notebook") {
        refreshFromStorage();
      }
    };
    window.addEventListener("platform-resources-updated", onUpdate);
    return () => window.removeEventListener("platform-resources-updated", onUpdate);
  }, [refreshFromStorage]);

  useEffect(() => {
    if (!hydrated) {
      return;
    }
    writeJsonStorage(NOTEBOOK_STORAGE_KEYS.records, notebooks);
  }, [hydrated, notebooks]);

  const patchNotebook = useCallback((id: string, patch: Partial<NotebookRecord>) => {
    setNotebooks((current) =>
      current.map((item) =>
        item.id === id ? { ...item, ...patch, updatedAt: isoNow() } : item,
      ),
    );
  }, []);

  const appendActivity = useCallback(
    (
      id: string,
      event: Omit<Parameters<typeof createActivityEvent>[0], never>,
    ) => {
      const entry = createActivityEvent(event);
      setNotebooks((current) =>
        current.map((item) =>
          item.id === id
            ? { ...item, activity: [entry, ...item.activity], updatedAt: isoNow() }
            : item,
        ),
      );
    },
    [],
  );

  const createNotebook = useCallback(
    (values: NotebookFormValues, options?: { provisioningPace?: ProvisioningDemoPace }) => {
      const computeOk = validateComputeCompatibility(values);
      const storageOk = validateStorageCompatibility(values);
      if (!computeOk.ok || !storageOk.ok) {
        throw new Error("invalid_configuration");
      }
      const id = `nb-${Date.now().toString(36)}`;
      const pace = options?.provisioningPace ?? "standard";
      const stageMs = resolveProvisioningStageMs(
        pace,
        NOTEBOOK_PROVISIONING_STAGES.length,
      );
      const record = {
        ...buildNotebookRecord(values, id),
        provisioning: { stageIndex: 0, failed: false, stageMs, demoPace: pace },
      };
      setNotebooks((current) => [record, ...current]);
      writeJsonStorage(`${NOTEBOOK_STORAGE_KEYS.provisioningPrefix}${id}`, record.provisioning);
      return record;
    },
    [],
  );

  const getNotebook = useCallback(
    (id: string) => notebooks.find((item) => item.id === id),
    [notebooks],
  );

  const setProvisioningState = useCallback(
    (id: string, state: NotebookProvisioningState) => {
      patchNotebook(id, { provisioning: state });
    },
    [patchNotebook],
  );

  const updateStatus = useCallback(
    (
      id: string,
      status: NotebookStatus,
      extra?: {
        workspaceReadiness?: WorkspaceReadiness;
        provisioning?: NotebookProvisioningState;
      },
    ) => {
      patchNotebook(id, {
        status,
        workspaceReadiness: extra?.workspaceReadiness,
        provisioning: extra?.provisioning,
      });
    },
    [patchNotebook],
  );

  const updateDisplayName = useCallback(
    (id: string, displayName: string) => {
      const trimmed = displayName.trim();
      setNotebooks((current) =>
        current.map((item) =>
          item.id === id
            ? {
                ...item,
                displayName: trimmed || undefined,
                form: { ...item.form, displayName: trimmed || undefined },
                updatedAt: isoNow(),
              }
            : item,
        ),
      );
      appendActivity(id, {
        title: "Display name updated",
        description: trimmed || "Cleared display name",
        status: "info",
        actor: "You",
      });
    },
    [appendActivity],
  );

  const updateAutoStop = useCallback(
    (id: string, autoStopEnabled: boolean, idleTimeoutMinutes: number) => {
      setNotebooks((current) =>
        current.map((item) =>
          item.id === id
            ? {
                ...item,
                autoStopEnabled,
                idleTimeoutMinutes,
                form: { ...item.form, autoStopEnabled, idleTimeoutMinutes },
                updatedAt: isoNow(),
              }
            : item,
        ),
      );
      appendActivity(id, {
        title: "Auto-stop settings changed",
        description: autoStopEnabled
          ? `Idle timeout set to ${idleTimeoutMinutes} minutes (mock policy).`
          : "Auto-stop disabled (mock policy).",
        status: "info",
        actor: "You",
      });
    },
    [appendActivity],
  );

  const deleteNotebook = useCallback(
    (id: string) => {
      setNotebooks((current) => current.filter((item) => item.id !== id));
    },
    [],
  );

  const isTechnicalNameTaken = useCallback(
    (name: string, excludeId?: string) =>
      notebooks.some(
        (item) =>
          item.id !== excludeId &&
          item.technicalName.toLowerCase() === name.trim().toLowerCase(),
      ),
    [notebooks],
  );

  const value = useMemo(
    () => ({
      notebooks,
      hydrated,
      refreshFromStorage,
      createNotebook,
      getNotebook,
      patchNotebook,
      setProvisioningState,
      appendActivity,
      updateStatus,
      updateDisplayName,
      updateAutoStop,
      deleteNotebook,
      isTechnicalNameTaken,
    }),
    [
      notebooks,
      hydrated,
      refreshFromStorage,
      createNotebook,
      getNotebook,
      patchNotebook,
      setProvisioningState,
      appendActivity,
      updateStatus,
      updateDisplayName,
      updateAutoStop,
      deleteNotebook,
      isTechnicalNameTaken,
    ],
  );

  return <NotebooksContext.Provider value={value}>{children}</NotebooksContext.Provider>;
}

export function useNotebooksStore() {
  const context = useContext(NotebooksContext);
  if (!context) {
    throw new Error("useNotebooksStore requires NotebooksProvider");
  }
  return context;
}