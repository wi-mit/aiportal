/**
 * Rafay Platform API configuration (server-side only).
 *
 * Set these in `.env.local` locally or Kubernetes Secrets in production:
 *   - `RAFAY_BASE_URL`:   Controller URL (default: https://console.rafay.dev)
 *   - `RAFAY_API_KEY`:    API key sent in the `X-RAFAY-API-KEYID` header
 *   - `RAFAY_PROJECT_ID`: Default project ID when the UI does not select one (e.g. `knoz4l2`)
 */

export interface RafayConfig {
  baseUrl: string;
  apiKey: string;
  projectId: string;
}

const DEFAULT_RAFAY_BASE_URL = "https://console.rafay.dev";

export function getRafayConfig(): RafayConfig | null {
  const apiKey = process.env.RAFAY_API_KEY?.trim() ?? "";
  const projectId = process.env.RAFAY_PROJECT_ID?.trim() ?? "";
  if (!apiKey || !projectId) {
    return null;
  }
  const baseUrl = (process.env.RAFAY_BASE_URL?.trim() || DEFAULT_RAFAY_BASE_URL).replace(/\/+$/, "");
  return { baseUrl, apiKey, projectId };
}
