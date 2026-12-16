import { readFile } from "node:fs/promises";
import path from "node:path";
import {
  DEFAULT_JUPYTER_DEMO_NOTEBOOK_ID,
  HARDCODED_JUPYTER_DEMO_HEALTH_URL,
  HARDCODED_JUPYTER_DEMO_PUBLIC_URL,
  JUPYTER_PREFER_HARDCODED_DEMO,
  JUPYTER_REMOTE_DEMO_LINKS_ALL_NOTEBOOKS,
} from "./jupyter-demo-constants";

const LOOPBACK_HEALTH_HOSTS = new Set(["127.0.0.1", "localhost", "[::1]"]);

/** Local dev defaults (no secrets). Override via `.env.local` in development. */
const DEV_DEFAULT_PUBLIC_URL = "http://127.0.0.1:8888/lab";
const DEV_DEFAULT_HEALTH_URL = "http://127.0.0.1:8888";

function readConfiguredUrl(primary: string | undefined, codeFallback: string): string {
  if (JUPYTER_PREFER_HARDCODED_DEMO) {
    return codeFallback;
  }
  const raw = primary?.trim();
  return raw && raw.length > 0 ? raw : codeFallback;
}

export function getJupyterDemoNotebookId(): string {
  const fromEnv = process.env.JUPYTER_DEMO_NOTEBOOK_ID?.trim();
  return fromEnv || DEFAULT_JUPYTER_DEMO_NOTEBOOK_ID;
}

function hostnameOf(raw: string | undefined): string | null {
  if (!raw?.trim()) {
    return null;
  }
  try {
    return new URL(raw.trim()).hostname;
  } catch {
    return null;
  }
}

function allowedJupyterHosts(): Set<string> {
  const hosts = new Set(LOOPBACK_HEALTH_HOSTS);
  for (const raw of [
    process.env.JUPYTER_DEMO_PUBLIC_URL,
    process.env.JUPYTER_DEMO_HEALTH_URL,
    HARDCODED_JUPYTER_DEMO_PUBLIC_URL,
    HARDCODED_JUPYTER_DEMO_HEALTH_URL,
    DEV_DEFAULT_PUBLIC_URL,
    DEV_DEFAULT_HEALTH_URL,
  ]) {
    const host = hostnameOf(raw);
    if (host) {
      hosts.add(host);
    }
  }
  return hosts;
}

function parseTrustedDevUrl(raw: string | undefined): URL | null {
  if (!raw?.trim()) {
    return null;
  }
  try {
    const url = new URL(raw.trim());
    if (url.protocol !== "http:" && url.protocol !== "https:") {
      return null;
    }
    if (!allowedJupyterHosts().has(url.hostname)) {
      return null;
    }
    return url;
  } catch {
    return null;
  }
}

export function getJupyterDemoPublicUrl(): string | null {
  const url = parseTrustedDevUrl(
    readConfiguredUrl(
      process.env.JUPYTER_DEMO_PUBLIC_URL,
      HARDCODED_JUPYTER_DEMO_PUBLIC_URL,
    ),
  );
  return url?.toString() ?? null;
}

function resolveHealthProbeUrl(publicUrl: URL): URL {
  const explicit = parseTrustedDevUrl(
    readConfiguredUrl(
      process.env.JUPYTER_DEMO_HEALTH_URL,
      HARDCODED_JUPYTER_DEMO_HEALTH_URL,
    ),
  );
  return explicit ?? publicUrl;
}

const SERVER_ALIVE_STATUSES = new Set([200, 301, 302, 401, 403, 404]);

export type JupyterDemoHealthResult = {
  status: "ready" | "unavailable" | "not_configured";
  openUrl?: string;
  linkedNotebookId: string;
  runtimeLabel: string;
  /** True when a dev-only access token can be retrieved for the linked demo notebook. */
  accessTokenConfigured: boolean;
};

/** Server-only demo token — omit from client bundles; use `JUPYTER_DEMO_TOKEN` when hardcode flag is off. */
const HARDCODED_JUPYTER_DEMO_ACCESS_TOKEN =
  "9ur4cGtmX0o1ss2A2m-WlEIzJpLnyxAK";

/** Server-side only — never expose via NEXT_PUBLIC_* or client bundles. */
export async function resolveJupyterDemoAccessToken(): Promise<string | null> {
  if (JUPYTER_PREFER_HARDCODED_DEMO) {
    const hardcoded = HARDCODED_JUPYTER_DEMO_ACCESS_TOKEN.trim();
    return hardcoded.length > 0 ? hardcoded : null;
  }

  const fromEnv = process.env.JUPYTER_DEMO_TOKEN?.trim();
  if (fromEnv) {
    return fromEnv;
  }
  if (process.env.NODE_ENV !== "development") {
    return null;
  }
  try {
    const envPath = path.join(process.cwd(), "docker", "jupyter-demo", ".env");
    const content = await readFile(envPath, "utf8");
    for (const line of content.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) {
        continue;
      }
      if (trimmed.startsWith("JUPYTER_TOKEN=")) {
        const value = trimmed.slice("JUPYTER_TOKEN=".length).trim();
        return value.length > 0 ? value : null;
      }
    }
  } catch {
    /* optional local file */
  }
  return null;
}

export function isNotebookAuthorizedForDemoToken(notebookId: string): boolean {
  const id = notebookId.trim();
  if (!id) {
    return false;
  }
  if (JUPYTER_REMOTE_DEMO_LINKS_ALL_NOTEBOOKS) {
    return true;
  }
  if (process.env.NODE_ENV === "development") {
    return true;
  }
  return id === getJupyterDemoNotebookId();
}

export async function checkJupyterDemoHealth(): Promise<JupyterDemoHealthResult> {
  const linkedNotebookId = getJupyterDemoNotebookId();
  const runtimeLabel = "jupyter-demo";
  const accessTokenConfigured = Boolean(await resolveJupyterDemoAccessToken());
  const publicUrl = parseTrustedDevUrl(
    readConfiguredUrl(
      process.env.JUPYTER_DEMO_PUBLIC_URL,
      HARDCODED_JUPYTER_DEMO_PUBLIC_URL,
    ),
  );
  if (!publicUrl) {
    return {
      status: "not_configured",
      linkedNotebookId,
      runtimeLabel,
      accessTokenConfigured,
    };
  }

  const healthUrl = resolveHealthProbeUrl(publicUrl);
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 4_000);

  const configuredOpenUrl = publicUrl.toString();

  try {
    const response = await fetch(healthUrl.toString(), {
      method: "GET",
      redirect: "manual",
      signal: controller.signal,
      headers: { Accept: "text/html,application/json" },
    });
    if (SERVER_ALIVE_STATUSES.has(response.status)) {
      return {
        status: "ready",
        openUrl: configuredOpenUrl,
        linkedNotebookId,
        runtimeLabel,
        accessTokenConfigured,
      };
    }
    return {
      status: "unavailable",
      openUrl: configuredOpenUrl,
      linkedNotebookId,
      runtimeLabel,
      accessTokenConfigured,
    };
  } catch {
    return {
      status: "unavailable",
      openUrl: configuredOpenUrl,
      linkedNotebookId,
      runtimeLabel,
      accessTokenConfigured,
    };
  } finally {
    clearTimeout(timeout);
  }
}