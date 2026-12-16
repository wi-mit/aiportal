import { getRafayConfig, type RafayConfig } from "./config";

export type RafayErrorCode =
  | "not_configured"
  | "unauthorized"
  | "not_found"
  | "timeout"
  | "upstream_error";

export class RafayApiError extends Error {
  constructor(
    readonly code: RafayErrorCode,
    readonly status: number,
    message?: string,
  ) {
    super(message ?? code);
    this.name = "RafayApiError";
  }
}

export interface RafayRequestOptions {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
  timeoutMs?: number;
  signal?: AbortSignal;
}

const DEFAULT_TIMEOUT_MS = 20_000;

/**
 * Server-side HTTP client for Rafay Platform APIs.
 * Attaches `X-RAFAY-API-KEYID` automatically and never exposes credentials to the browser.
 */
export async function rafayRequest<T>(
  path: string,
  options: RafayRequestOptions = {},
): Promise<{ data: T; config: RafayConfig }> {
  const config = getRafayConfig();
  if (!config) {
    throw new RafayApiError("not_configured", 503, "Rafay API is not configured on the server.");
  }

  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const url = `${config.baseUrl}${normalizedPath}`;
  const timeoutSignal = AbortSignal.timeout(options.timeoutMs ?? DEFAULT_TIMEOUT_MS);
  const signal = options.signal
    ? AbortSignal.any([options.signal, timeoutSignal])
    : timeoutSignal;

  let response: Response;
  try {
    response = await fetch(url, {
      method: options.method ?? "GET",
      headers: {
        Accept: "application/json",
        "X-RAFAY-API-KEYID": config.apiKey,
        ...(options.body !== undefined ? { "Content-Type": "application/json" } : {}),
      },
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
      cache: "no-store",
      signal,
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === "TimeoutError") {
      throw new RafayApiError("timeout", 504, "Rafay API request timed out.");
    }
    throw new RafayApiError("upstream_error", 502, "Failed to reach Rafay API.");
  }

  if (response.status === 401 || response.status === 403) {
    throw new RafayApiError("unauthorized", response.status, "Rafay API key was rejected.");
  }
  if (response.status === 404) {
    throw new RafayApiError("not_found", 404, "Rafay resource not found.");
  }
  if (!response.ok) {
    throw new RafayApiError(
      "upstream_error",
      response.status,
      `Rafay API returned HTTP ${response.status}.`,
    );
  }

  const data = (await response.json()) as T;
  return { data, config };
}
