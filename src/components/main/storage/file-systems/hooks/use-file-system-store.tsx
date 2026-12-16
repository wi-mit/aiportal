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
  FileSystemExportRecord,
  FileSystemProvisioningState,
  FileSystemRecord,
  MountTargetRecord,
} from "../mock/types";
import type { ProvisioningDemoPace } from "@/lib/provisioning-demo-timing";
import { normalizeFileSystemProvisioning } from "../lib/normalize-provisioning";
import {
  SEED_EXPORTS,
  SEED_EXTERNAL_MOUNT_TARGET,
  SEED_FILE_SYSTEMS,
  SEED_MOUNT_TARGETS,
} from "../mock/seed";
import { buildFileSystemBundle } from "../lib/build-records";
import type { FileSystemCreateFormValues } from "../lib/schema";
import { migrateFileSystemsList } from "../lib/migrate-file-system-persistence";
import {
  FILE_SYSTEM_STORAGE_KEYS,
  readJsonStorage,
  writeJsonStorage,
} from "../lib/persistence";
function id(prefix: string) {
  return `${prefix}-${Date.now().toString(36)}`;
}

type Persisted = {
  fileSystems: FileSystemRecord[];
  exports: FileSystemExportRecord[];
  mountTargets: MountTargetRecord[];
};

function loadPersisted(): Persisted {
  const mountTargets = readJsonStorage<MountTargetRecord[]>(
    FILE_SYSTEM_STORAGE_KEYS.mountTargets,
    [...SEED_MOUNT_TARGETS, SEED_EXTERNAL_MOUNT_TARGET],
  );
  const exports = readJsonStorage<FileSystemExportRecord[]>(
    FILE_SYSTEM_STORAGE_KEYS.exports,
    SEED_EXPORTS,
  );
  const storedFs = readJsonStorage<FileSystemRecord[]>(
    FILE_SYSTEM_STORAGE_KEYS.fileSystems,
    SEED_FILE_SYSTEMS,
  );
  const withProvisioning = storedFs.map((row) => ({
    ...row,
    provisioning: row.provisioning
      ? normalizeFileSystemProvisioning(row.provisioning)
      : undefined,
  }));
  const { records: fileSystems, changed: migrationChanged } =
    migrateFileSystemsList(withProvisioning);
  if (migrationChanged && storedFs.length > 0) {
    writeJsonStorage(FILE_SYSTEM_STORAGE_KEYS.fileSystems, fileSystems);
  }
  return { fileSystems, exports, mountTargets };
}

function persistAll(data: Persisted) {
  writeJsonStorage(FILE_SYSTEM_STORAGE_KEYS.fileSystems, data.fileSystems);
  writeJsonStorage(FILE_SYSTEM_STORAGE_KEYS.exports, data.exports);
  writeJsonStorage(FILE_SYSTEM_STORAGE_KEYS.mountTargets, data.mountTargets);
}

interface FileSystemStoreValue {
  hydrated: boolean;
  fileSystems: FileSystemRecord[];
  exports: FileSystemExportRecord[];
  mountTargets: MountTargetRecord[];
  getFileSystem: (id: string) => FileSystemRecord | undefined;
  GITEXport: (id: string) => FileSystemExportRecord | undefined;
  getMountTarget: (id: string) => MountTargetRecord | undefined;
  createFileSystem: (
    form: FileSystemCreateFormValues,
    options?: { provisioningPace?: ProvisioningDemoPace },
  ) => FileSystemRecord;
  deleteFileSystem: (id: string) => boolean;
  setProvisioningState: (id: string, state: FileSystemProvisioningState) => void;
  updateFileSystemRecord: (
    id: string,
    patch: Partial<
      Pick<FileSystemRecord, "lifecycleStatus" | "provisioning" | "nfsEndpoint" | "activity">
    >,
  ) => void;
  updateExportStatus: (exportId: string, status: FileSystemExportRecord["status"]) => void;
  updateMountTargetStatus: (mtId: string, status: MountTargetRecord["lifecycleStatus"]) => void;
  refreshFromStorage: () => void;
}

const Ctx = createContext<FileSystemStoreValue | null>(null);

export function FileSystemsProvider({ children }: { children: ReactNode }) {
  const [fileSystems, setFileSystems] = useState(SEED_FILE_SYSTEMS);
  const [exports, setExports] = useState(SEED_EXPORTS);
  const [mountTargets, setMountTargets] = useState([
    ...SEED_MOUNT_TARGETS,
    SEED_EXTERNAL_MOUNT_TARGET,
  ]);
  const [hydrated, setHydrated] = useState(false);

  const refreshFromStorage = useCallback(() => {
    const data = loadPersisted();
    setFileSystems(data.fileSystems);
    setExports(data.exports);
    setMountTargets(data.mountTargets);
  }, []);

  useEffect(() => {
    refreshFromStorage();
    setHydrated(true);
    const onStorage = () => refreshFromStorage();
    window.addEventListener("file-systems-storage", onStorage);
    window.addEventListener("portal-demo-storage-reset", onStorage);
    return () => {
      window.removeEventListener("file-systems-storage", onStorage);
      window.removeEventListener("portal-demo-storage-reset", onStorage);
    };
  }, [refreshFromStorage]);

  const save = useCallback(
    (next: Persisted) => {
      setFileSystems(next.fileSystems);
      setExports(next.exports);
      setMountTargets(next.mountTargets);
      persistAll(next);
    },
    [],
  );

  const getFileSystem = useCallback(
    (fsId: string) => fileSystems.find((f) => f.id === fsId),
    [fileSystems],
  );
  const GITEXport = useCallback(
    (exportId: string) => exports.find((e) => e.id === exportId),
    [exports],
  );
  const getMountTarget = useCallback(
    (mtId: string) => mountTargets.find((m) => m.id === mtId),
    [mountTargets],
  );

  const createFileSystem = useCallback(
    (
      form: FileSystemCreateFormValues,
      options?: { provisioningPace?: ProvisioningDemoPace },
    ) => {
      const fsId = id("fs");
      const exportId = id("exp");
      const mountTargetId =
        form.mountTargetMode === "existing" && form.existingMountTargetId
          ? form.existingMountTargetId
          : id("mt");
      const regionId = "aiportal-dso-dubai";
      const pace = options?.provisioningPace ?? "standard";
      const bundle = buildFileSystemBundle(
        fsId,
        exportId,
        mountTargetId,
        form,
        regionId,
        pace,
      );

      if (form.mountTargetMode === "existing") {
        const existing = mountTargets.find((m) => m.id === mountTargetId);
        bundle.fileSystem.nfsEndpoint = existing?.privateIpv4;
      }

      const nextMountTargets = bundle.mountTarget
        ? [bundle.mountTarget, ...mountTargets]
        : mountTargets;

      const next: Persisted = {
        fileSystems: [bundle.fileSystem, ...fileSystems],
        exports: [bundle.export, ...exports],
        mountTargets: nextMountTargets,
      };
      save(next);
      if (bundle.fileSystem.provisioning) {
        writeJsonStorage(
          `${FILE_SYSTEM_STORAGE_KEYS.provisioningPrefix}${fsId}`,
          bundle.fileSystem.provisioning,
        );
      }
      return bundle.fileSystem;
    },
    [exports, fileSystems, mountTargets, save],
  );

  const deleteFileSystem = useCallback(
    (fsId: string) => {
      const row = fileSystems.find((f) => f.id === fsId);
      if (!row) {
        return false;
      }
      if (row.sourceProvider === "national_hypercloud") {
        return false;
      }
      if (row.resourceLock === "delete" || row.resourceLock === "full") {
        return false;
      }
      const next: Persisted = {
        fileSystems: fileSystems.filter((f) => f.id !== fsId),
        exports: exports.filter((e) => e.fileSystemId !== fsId),
        mountTargets,
      };
      save(next);
      return true;
    },
    [exports, fileSystems, mountTargets, save],
  );

  const setProvisioningState = useCallback(
    (fsId: string, state: FileSystemProvisioningState) => {
      const nextFs = fileSystems.map((row) =>
        row.id === fsId ? { ...row, provisioning: state } : row,
      );
      save({ fileSystems: nextFs, exports, mountTargets });
    },
    [exports, fileSystems, mountTargets, save],
  );

  const updateFileSystemRecord = useCallback(
    (
      fsId: string,
      patch: Partial<
        Pick<FileSystemRecord, "lifecycleStatus" | "provisioning" | "nfsEndpoint" | "activity">
      >,
    ) => {
      const nextFs = fileSystems.map((row) =>
        row.id === fsId ? { ...row, ...patch, updatedAt: new Date().toISOString() } : row,
      );
      save({ fileSystems: nextFs, exports, mountTargets });
    },
    [exports, fileSystems, mountTargets, save],
  );

  const updateExportStatus = useCallback(
    (exportId: string, status: FileSystemExportRecord["status"]) => {
      const nextExports = exports.map((e) => (e.id === exportId ? { ...e, status } : e));
      save({ fileSystems, exports: nextExports, mountTargets });
    },
    [exports, fileSystems, mountTargets, save],
  );

  const updateMountTargetStatus = useCallback(
    (mtId: string, status: MountTargetRecord["lifecycleStatus"]) => {
      const nextMountTargets = mountTargets.map((m) =>
        m.id === mtId ? { ...m, lifecycleStatus: status } : m,
      );
      save({ fileSystems, exports, mountTargets: nextMountTargets });
    },
    [exports, fileSystems, mountTargets, save],
  );

  const value = useMemo(
    () => ({
      hydrated,
      fileSystems,
      exports,
      mountTargets,
      getFileSystem,
      GITEXport,
      getMountTarget,
      createFileSystem,
      deleteFileSystem,
      setProvisioningState,
      updateFileSystemRecord,
      updateExportStatus,
      updateMountTargetStatus,
      refreshFromStorage,
    }),
    [
      hydrated,
      fileSystems,
      exports,
      mountTargets,
      getFileSystem,
      GITEXport,
      getMountTarget,
      createFileSystem,
      deleteFileSystem,
      setProvisioningState,
      updateFileSystemRecord,
      updateExportStatus,
      updateMountTargetStatus,
      refreshFromStorage,
    ],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useFileSystemStore() {
  const ctx = useContext(Ctx);
  if (!ctx) {
    throw new Error("useFileSystemStore requires FileSystemsProvider");
  }
  return ctx;
}