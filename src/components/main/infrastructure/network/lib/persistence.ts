import { ensurePortalDemoStorageVersion } from "@/lib/portal-demo-storage-reset";

export const NETWORK_STORAGE_KEYS = {
  vcns: "network:vcns",
  subnets: "network:subnets",
  dhcpOptions: "network:dhcp-options",
  routeTables: "network:route-tables",
  securityLists: "network:security-lists",
  networkSecurityGroups: "network:nsgs",
  gateways: "network:gateways",
  draft: "network:vcn-create-draft",
  provisioningPrefix: "network:vcn-provisioning:",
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