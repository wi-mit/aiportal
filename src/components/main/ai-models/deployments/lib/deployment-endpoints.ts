import type { ModelDeploymentRecord, ModelEndpointRecord } from "../mock/types";

export function resolveDeploymentBaseUrl(
  deployment: ModelDeploymentRecord,
  endpoint?: ModelEndpointRecord,
): string {
  const fromEndpoint = endpoint?.url ?? deployment.endpoint?.url ?? "";
  if (fromEndpoint.trim()) {
    return fromEndpoint.replace(/\/$/, "");
  }
  const fqdn = deployment.fqdn?.trim();
  if (!fqdn) {
    return "";
  }
  const port = deployment.servicePort ?? 443;
  if (port === 443) {
    return `https://${fqdn}`;
  }
  if (port === 80) {
    return `http://${fqdn}`;
  }
  return `https://${fqdn}:${port}`;
}

export function resolveInferenceApiUrl(
  deployment: ModelDeploymentRecord,
  endpoint?: ModelEndpointRecord,
): string {
  const base = resolveDeploymentBaseUrl(deployment, endpoint);
  if (!base) {
    return "";
  }
  return `${base}/v1/chat/completions`;
}

export function resolveMetricsUrl(
  deployment: ModelDeploymentRecord,
  endpoint?: ModelEndpointRecord,
): string {
  const base = resolveDeploymentBaseUrl(deployment, endpoint);
  if (!base) {
    return "";
  }
  return `${base}/metrics`;
}