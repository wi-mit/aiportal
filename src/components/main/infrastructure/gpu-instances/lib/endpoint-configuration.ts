import { MOCK_TLS_CERTIFICATES } from "../mock/catalog";
import type { GpuInstanceFormSchema } from "./schema";

export interface EndpointStepValidationIssue {
  field: keyof GpuInstanceFormSchema;
  message: string;
}

const HOSTNAME_RE =
  /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i;

export function validateEndpointStep(
  form: GpuInstanceFormSchema,
): EndpointStepValidationIssue[] {
  if (!form.endpointEnabled) {
    return [];
  }
  const issues: EndpointStepValidationIssue[] = [];
  if (!form.endpointName?.trim()) {
    issues.push({ field: "endpointName", message: "Endpoint name is required." });
  }
  const host = form.endpointHostname?.trim() ?? "";
  if (!host) {
    issues.push({ field: "endpointHostname", message: "Domain or hostname is required." });
  } else if (host.includes("://") || host.includes("/") || host.includes(":")) {
    issues.push({
      field: "endpointHostname",
      message: "Enter a hostname only (no protocol, path or port).",
    });
  } else if (!HOSTNAME_RE.test(host)) {
    issues.push({
      field: "endpointHostname",
      message: "Enter a valid domain or hostname.",
    });
  }
  const port = form.endpointApplicationPort;
  if (port == null || port < 1 || port > 65535) {
    issues.push({
      field: "endpointApplicationPort",
      message: "Enter a valid application port (1–65535).",
    });
  }
  if (form.endpointTlsMode === "EXISTING" && !form.endpointCertificateId) {
    issues.push({
      field: "endpointCertificateId",
      message: "Select an existing certificate.",
    });
  } else if (
    form.endpointTlsMode === "EXISTING" &&
    form.endpointCertificateId &&
    host
  ) {
    const cert = MOCK_TLS_CERTIFICATES.find((c) => c.id === form.endpointCertificateId);
    const covers = cert?.domains.some((d) => {
      if (d.startsWith("*.")) {
        const base = d.slice(2);
        return host === base || host.endsWith(`.${base}`);
      }
      return d === host;
    });
    if (!covers) {
      issues.push({
        field: "endpointCertificateId",
        message: "Selected certificate does not cover this hostname.",
      });
    }
  }
  if (form.endpointTlsMode === "CUSTOM" && !form.endpointCustomCertDemoName?.trim()) {
    issues.push({
      field: "endpointTlsMode",
      message: "Select a certificate file for pending secure import (demo metadata only).",
    });
  }
  return issues;
}

export function isValidEndpointHostname(hostname: string): boolean {
  const host = hostname.trim();
  if (!host || host.includes("://") || host.includes("/") || host.includes(":")) {
    return false;
  }
  return HOSTNAME_RE.test(host);
}

export function endpointCompactSummaryLabel(
  form: GpuInstanceFormSchema,
): "disabled" | "incomplete" | "configured" {
  if (!form.endpointEnabled) {
    return "disabled";
  }
  if (validateEndpointStep(form).length > 0) {
    return "incomplete";
  }
  return "configured";
}

export function endpointActivationLabel(form: GpuInstanceFormSchema): string {
  if (!form.endpointEnabled) {
    return "NOT_CONFIGURED";
  }
  return "PENDING_DEPLOYMENT";
}

export function endpointPublicUrl(hostname: string): string {
  const host = hostname.trim();
  if (!host) {
    return "—";
  }
  return `https://${host}`;
}