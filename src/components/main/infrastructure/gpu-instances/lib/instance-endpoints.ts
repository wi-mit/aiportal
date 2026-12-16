import { MOCK_TLS_CERTIFICATES } from "../mock/catalog";
import type { GpuInstanceFormSchema } from "./schema";
import type {
  GpuInstanceRecord,
  InstanceEndpointRecord,
  InstanceEndpointStatus,
} from "../mock/types";
import { validateEndpointStep } from "./endpoint-configuration";

export const DEMO_EDGE_GATEWAY_TEMPLATE = "edge-{regionId}.gpu.hypercloud.demo";

export function mockDnsTarget(regionId: string): string {
  return DEMO_EDGE_GATEWAY_TEMPLATE.replace("{regionId}", regionId);
}

export function recalculateEndpointStatuses(
  record: GpuInstanceRecord,
): InstanceEndpointRecord[] {
  if (!record.endpoints?.length) {
    return [];
  }
  return record.endpoints.map((ep) => {
    let status: InstanceEndpointStatus = ep.status;
    if (ep.status === "disabled") {
      return ep;
    }
    if (record.status !== "running") {
      status = "waiting_app";
    } else if (!ep.dnsVerified) {
      status = ep.tlsMode === "MANAGED" ? "pending_cert" : "pending_dns";
    } else if (record.status === "running") {
      status = "active";
    }
    return { ...ep, status, updatedAt: new Date().toISOString() };
  });
}

export function formToEndpointRecord(
  form: GpuInstanceFormSchema,
  instanceId: string,
  existing?: InstanceEndpointRecord,
): InstanceEndpointRecord {
  const now = new Date().toISOString();
  return {
    id: existing?.id ?? `ep-${Date.now().toString(36)}`,
    name: form.endpointName?.trim() ?? "",
    hostname: form.endpointHostname?.trim() ?? "",
    applicationPort: form.endpointApplicationPort ?? 8080,
    exposureType: form.endpointExposureType,
    backendProtocol: form.endpointBackendProtocol,
    tlsMode: form.endpointTlsMode,
    certificateId: form.endpointCertificateId,
    redirectHttps: form.endpointRedirectHttps,
    healthPath: form.endpointHealthPath,
    status: "pending_dns",
    dnsVerified: false,
    createdAt: existing?.createdAt ?? now,
    updatedAt: now,
  };
}

export function validateEndpointForm(
  form: Pick<
    GpuInstanceFormSchema,
    | "endpointName"
    | "endpointHostname"
    | "endpointApplicationPort"
    | "endpointTlsMode"
    | "endpointCertificateId"
    | "endpointCustomCertDemoName"
  >,
): string[] {
  const mock = {
    endpointEnabled: true,
    endpointExposureType: "PUBLIC" as const,
    endpointBackendProtocol: "HTTP" as const,
    ...form,
  } as GpuInstanceFormSchema;
  return validateEndpointStep(mock).map((i) => i.message);
}

export function certificateLabel(certificateId?: string): string | undefined {
  if (!certificateId) {
    return undefined;
  }
  return MOCK_TLS_CERTIFICATES.find((c) => c.id === certificateId)?.name;
}