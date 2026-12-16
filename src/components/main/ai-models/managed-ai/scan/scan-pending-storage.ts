import type { ProvisioningDemoPace } from "@/lib/provisioning-demo-timing";

const STORAGE_PREFIX = "managed-ai-scan-session:";

export type ManagedAiScanPendingRequest = {
  repositoryUrl: string;
  branch: string;
  path: string;
  token: string;
  compartmentId: string;
  demoPace: ProvisioningDemoPace;
  createdAt: string;
};

export function createScanSessionId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `scan-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function savePendingScan(
  sessionId: string,
  request: ManagedAiScanPendingRequest,
): void {
  if (typeof sessionStorage === "undefined") {
    return;
  }
  sessionStorage.setItem(`${STORAGE_PREFIX}${sessionId}`, JSON.stringify(request));
}

export function readPendingScan(sessionId: string): ManagedAiScanPendingRequest | null {
  if (typeof sessionStorage === "undefined") {
    return null;
  }
  const raw = sessionStorage.getItem(`${STORAGE_PREFIX}${sessionId}`);
  if (!raw) {
    return null;
  }
  try {
    return JSON.parse(raw) as ManagedAiScanPendingRequest;
  } catch {
    return null;
  }
}

export function clearPendingScan(sessionId: string): void {
  if (typeof sessionStorage === "undefined") {
    return;
  }
  sessionStorage.removeItem(`${STORAGE_PREFIX}${sessionId}`);
}

export function repositoryLabelFromUrl(url: string): string {
  try {
    const parsed = new URL(url.trim());
    const parts = parsed.pathname.split("/").filter(Boolean);
    if (parts.length >= 2) {
      return `${parts[parts.length - 2]}/${parts[parts.length - 1]}`;
    }
    return parsed.hostname;
  } catch {
    const trimmed = url.trim();
    return trimmed.length > 48 ? `${trimmed.slice(0, 45)}…` : trimmed;
  }
}