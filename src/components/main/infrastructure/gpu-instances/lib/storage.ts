import { ensurePortalDemoStorageVersion } from "@/lib/portal-demo-storage-reset";

const isBrowser = typeof window !== "undefined";

export function readJsonStorage<T>(key: string, fallback: T): T {
  if (!isBrowser) {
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

export interface WriteJsonStorageOptions {
  /** When true, dispatches `gpu-instances-storage` for cross-component sync (same tab). */
  notify?: boolean;
}

export function writeJsonStorage<T>(
  key: string,
  value: T,
  options?: WriteJsonStorageOptions,
): void {
  if (!isBrowser) {
    return;
  }
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    if (options?.notify) {
      window.dispatchEvent(new CustomEvent("gpu-instances-storage", { detail: key }));
    }
  } catch {
    // ignore quota errors in demo
  }
}

export function removeStorageKey(
  key: string,
  options?: WriteJsonStorageOptions,
): void {
  if (!isBrowser) {
    return;
  }
  window.localStorage.removeItem(key);
  if (options?.notify) {
    window.dispatchEvent(new CustomEvent("gpu-instances-storage", { detail: key }));
  }
}

export const STORAGE_KEYS = {
  instances: "gpu-instances:records",
  draft: "gpu-instances:draft",
  provisioningPrefix: "gpu-instances:provisioning:",
  sshKeys: "gpu-instances:ssh-keys",
  securityGroups: "gpu-instances:security-groups",
} as const;
