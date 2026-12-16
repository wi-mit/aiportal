export type DemoResourceType = "model-service" | "agentic-harness" | "managed-ai";

export type DemoApiKeyStatus = "active" | "revoked";

export interface DemoApiKeyRegistration {
  resourceType: DemoResourceType;
  deploymentId: string;
  secretHash: string;
  /** Short display label, e.g. gitex_aiportal_••••a1b2c3 */
  fingerprint: string;
  status: DemoApiKeyStatus;
  createdAt: string;
  lastGeneratedAt: string;
}

export type DemoKeyValidationResult =
  | "valid"
  | "missing"
  | "invalid"
  | "wrong-deployment"
  | "revoked";

const STORAGE_KEY = "aiportal:demo-deployment-api-keys";
const STORAGE_EVENT = "aiportal:demo-deployment-api-keys-changed";

export function generateDemoApiKeyValue(): string {
  const bytes = new Uint8Array(18);
  if (typeof crypto !== "undefined" && crypto.getRandomValues) {
    crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < bytes.length; i += 1) {
      bytes[i] = Math.floor(Math.random() * 256);
    }
  }
  const segment = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
  return `gitex_aiportal_${segment}`;
}

export async function hashDemoApiKeySecret(secret: string): Promise<string> {
  const normalized = secret.trim();
  if (typeof crypto !== "undefined" && crypto.subtle) {
    const digest = await crypto.subtle.digest(
      "SHA-256",
      new TextEncoder().encode(normalized),
    );
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
  }
  let hash = 0;
  for (let i = 0; i < normalized.length; i += 1) {
    hash = (Math.imul(31, hash) + normalized.charCodeAt(i)) | 0;
  }
  return `fallback_${Math.abs(hash).toString(16)}_${normalized.length}`;
}

export function formatDemoKeyFingerprint(secretHash: string): string {
  return `gitex_aiportal_••••${secretHash.slice(-6)}`;
}

const LEGACY_STORAGE_KEY = "nhai:demo-deployment-api-keys";

function readAll(): DemoApiKeyRegistration[] {
  if (typeof window === "undefined") {
    return [];
  }
  try {
    let raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      raw = window.localStorage.getItem(LEGACY_STORAGE_KEY);
      if (raw) {
        window.localStorage.setItem(STORAGE_KEY, raw);
        window.localStorage.removeItem(LEGACY_STORAGE_KEY);
      }
    }
    if (!raw) {
      return [];
    }
    const parsed = JSON.parse(raw) as DemoApiKeyRegistration[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeAll(records: DemoApiKeyRegistration[]) {
  if (typeof window === "undefined") {
    return;
  }
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
  window.dispatchEvent(new Event(STORAGE_EVENT));
}

export function getDemoApiKeyRegistration(
  resourceType: DemoResourceType,
  deploymentId: string,
): DemoApiKeyRegistration | undefined {
  return readAll().find(
    (r) => r.resourceType === resourceType && r.deploymentId === deploymentId,
  );
}

export async function registerDemoApiKey(
  resourceType: DemoResourceType,
  deploymentId: string,
  rawSecret: string,
): Promise<DemoApiKeyRegistration> {
  const secretHash = await hashDemoApiKeySecret(rawSecret);
  const now = new Date().toISOString();
  const next: DemoApiKeyRegistration = {
    resourceType,
    deploymentId,
    secretHash,
    fingerprint: formatDemoKeyFingerprint(secretHash),
    status: "active",
    createdAt: now,
    lastGeneratedAt: now,
  };
  const filtered = readAll().filter(
    (r) => !(r.resourceType === resourceType && r.deploymentId === deploymentId),
  );
  writeAll([next, ...filtered]);
  return next;
}

export function revokeDemoApiKey(
  resourceType: DemoResourceType,
  deploymentId: string,
): DemoApiKeyRegistration | undefined {
  const all = readAll();
  let updated: DemoApiKeyRegistration | undefined;
  const next = all.map((r) => {
    if (r.resourceType === resourceType && r.deploymentId === deploymentId) {
      updated = { ...r, status: "revoked" as const };
      return updated;
    }
    return r;
  });
  if (updated) {
    writeAll(next);
  }
  return updated;
}

export async function validateDemoApiKey(
  resourceType: DemoResourceType,
  deploymentId: string,
  rawSecret: string,
): Promise<DemoKeyValidationResult> {
  const trimmed = rawSecret.trim();
  if (!trimmed) {
    return "missing";
  }
  const lower = trimmed.toLowerCase();
  const formatOk =
    lower.startsWith("gitex_aiportal_") ||
    lower.startsWith("gitex_nhai_") ||
    trimmed.startsWith("GITEX_sk_");
  if (!formatOk) {
    return "invalid";
  }
  const registration = getDemoApiKeyRegistration(resourceType, deploymentId);
  if (!registration) {
    const hash = await hashDemoApiKeySecret(trimmed);
    const matchElsewhere = readAll().find(
      (r) => r.secretHash === hash && r.status === "active",
    );
    if (matchElsewhere) {
      return "wrong-deployment";
    }
    return "invalid";
  }
  if (registration.status === "revoked") {
    return "revoked";
  }
  const hash = await hashDemoApiKeySecret(trimmed);
  if (hash !== registration.secretHash) {
    const matchElsewhere = readAll().find(
      (r) => r.secretHash === hash && r.status === "active",
    );
    if (matchElsewhere) {
      return matchElsewhere.deploymentId === deploymentId &&
        matchElsewhere.resourceType === resourceType
        ? "invalid"
        : "wrong-deployment";
    }
    return "invalid";
  }
  return "valid";
}

export function subscribeDemoApiKeyStore(listener: () => void) {
  if (typeof window === "undefined") {
    return () => undefined;
  }
  const handler = () => listener();
  window.addEventListener(STORAGE_EVENT, handler);
  window.addEventListener("storage", handler);
  return () => {
    window.removeEventListener(STORAGE_EVENT, handler);
    window.removeEventListener("storage", handler);
  };
}