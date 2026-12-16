const isBrowser = typeof window !== "undefined";

export const BILLING_STORAGE_KEYS = {
  state: "billing:state:v1",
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

export function writeJsonStorage<T>(key: string, value: T): void {
  if (!isBrowser) {
    return;
  }
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    window.dispatchEvent(new CustomEvent("billing-module-sync"));
  } catch {
    // quota
  }
}