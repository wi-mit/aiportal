const isBrowser = typeof window !== "undefined";

export const STORAGE_MODULE_KEYS = {
  volumes: "storage:volumes:v1",
  snapshots: "storage:snapshots:v1",
  buckets: "storage:buckets:v1",
  objects: "storage:objects:v1",
  activity: "storage:activity:v1",
  migration: "storage:migration:v1",
} as const;

export function readJsonStorage<T>(key: string, fallback: T): T {
  if (!isBrowser) {
    return fallback;
  }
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
      window.dispatchEvent(new CustomEvent("storage-module-sync", { detail: key }));
    }
  } catch {
    // demo quota
  }
}

export function removeStorageKey(key: string, options?: WriteJsonStorageOptions): void {
  if (!isBrowser) {
    return;
  }
  window.localStorage.removeItem(key);
  if (options?.notify) {
    window.dispatchEvent(new CustomEvent("storage-module-sync", { detail: key }));
  }
}