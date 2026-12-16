/**
 * One-shot demo data version — bump to wipe browser localStorage that still
 * contains legacy du / nhai / dudsodubai branding from older portal builds.
 */
export const PORTAL_DEMO_STORAGE_VERSION = "aiportal-brand-v2";

const VERSION_KEY = "portal:demo-storage-version";

/** Exact keys or prefixes removed on version mismatch (not theme/auth). */
const STORAGE_PREFIXES = [
  "network:",
  "compute:",
  "gpu-instances:",
  "storage:",
  "ai-models:",
  "agentic-harness:",
  "managed-ai:",
  "platform:approval-requests",
  "billing:",
  "support:",
  "nhai:",
  "aiportal:demo-deployment-api-keys",
  "projects:",
] as const;

const EXACT_KEYS = ["aiportal:demo-deployment-api-keys", "nhai:demo-deployment-api-keys"] as const;

let ensured = false;

function removeMatchingKeys(storage: Storage) {
  const toRemove: string[] = [];
  for (let i = 0; i < storage.length; i += 1) {
    const key = storage.key(i);
    if (!key) {
      continue;
    }
    if ((EXACT_KEYS as readonly string[]).includes(key)) {
      toRemove.push(key);
      continue;
    }
    if (STORAGE_PREFIXES.some((prefix) => key.startsWith(prefix))) {
      toRemove.push(key);
    }
  }
  for (const key of toRemove) {
    storage.removeItem(key);
  }
  return toRemove.length;
}

/**
 * Clears stale demo persistence once per version, then stamps the new version.
 * Call synchronously before any demo `readJsonStorage` (idempotent).
 */
export function ensurePortalDemoStorageVersion(): boolean {
  if (typeof window === "undefined") {
    return false;
  }
  if (ensured) {
    return false;
  }
  ensured = true;

  const current = window.localStorage.getItem(VERSION_KEY);
  if (current === PORTAL_DEMO_STORAGE_VERSION) {
    return false;
  }

  const removed = removeMatchingKeys(window.localStorage);
  removeMatchingKeys(window.sessionStorage);
  window.localStorage.setItem(VERSION_KEY, PORTAL_DEMO_STORAGE_VERSION);

  if (removed > 0) {
    window.dispatchEvent(new CustomEvent("portal-demo-storage-reset"));
  }
  return true;
}