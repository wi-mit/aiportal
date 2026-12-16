import { ensurePortalDemoStorageVersion } from "@/lib/portal-demo-storage-reset";

export const FILE_SYSTEM_STORAGE_KEYS = {
  fileSystems: "storage:file-systems",
  exports: "storage:file-system-exports",
  mountTargets: "storage:mount-targets",
  draft: "storage:file-system-create-draft:v2",
  provisioningPrefix: "storage:file-system-provisioning:",
} as const;

export function readJsonStorage<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") {
    return fallback;
  }
  ensurePortalDemoStorageVersion();
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) {
      return fallback;
    }
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function writeJsonStorage<T>(key: string, value: T | null) {
  if (typeof window === "undefined") {
    return;
  }
  if (value === null) {
    window.localStorage.removeItem(key);
    return;
  }
  window.localStorage.setItem(key, JSON.stringify(value));
}