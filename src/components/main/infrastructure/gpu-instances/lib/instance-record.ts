import type { GpuInstanceFormSchema } from "./schema";
import type {
  AttachedVolumeRecord,
  GpuInstanceRecord,
  InstanceActivityEvent,
  InstanceEndpointRecord,
  InstanceEndpointStatus,
  InstanceTelemetrySnapshot,
} from "../mock/types";
import { ENVIRONMENT_OS_OPTIONS } from "../mock/environment-catalog";
import { getResolvedEnvironmentDisplay } from "./environment-configuration";

const DEMO_USER = "You";

function hashSeed(input: string): number {
  let h = 0;
  for (let i = 0; i < input.length; i += 1) {
    h = (h << 5) - h + input.charCodeAt(i);
    h |= 0;
  }
  return Math.abs(h);
}

export function createTelemetrySnapshot(instanceId: string, gpuVramGb: number, ramGb: number): InstanceTelemetrySnapshot {
  const seed = hashSeed(instanceId);
  const gpuUtilPct = 35 + (seed % 45);
  const cpuUtilPct = 20 + (seed % 50);
  const gpuMemUsedGb = Math.round(gpuVramGb * (0.4 + (seed % 30) / 100) * 10) / 10;
  const ramUsedGb = Math.round(ramGb * (0.35 + (seed % 25) / 100) * 10) / 10;
  return {
    seed,
    gpuUtilPct,
    gpuMemUsedGb,
    cpuUtilPct,
    ramUsedGb,
    updatedAt: new Date().toISOString(),
  };
}

export function resolveOperatingSystemLabel(form: GpuInstanceFormSchema): string {
  const osFromEnv = ENVIRONMENT_OS_OPTIONS.find((o) => o.id === form.environmentOsId);
  if (osFromEnv?.label) {
    return osFromEnv.label;
  }
  const { entry } = getResolvedEnvironmentDisplay(form);
  return entry?.osName ?? "—";
}

export function resolveEnvironmentImageLabel(form: GpuInstanceFormSchema): string {
  const { entry, version } = getResolvedEnvironmentDisplay(form);
  if (entry && version) {
    return `${entry.displayName} · ${version.label}`;
  }
  if (entry) {
    return entry.displayName;
  }
  return "—";
}

function deriveEndpointStatus(
  record: GpuInstanceRecord,
  configured: boolean,
): InstanceEndpointStatus {
  if (!configured) {
    return "pending_config";
  }
  if (record.status === "failed") {
    return "error";
  }
  if (record.status !== "running") {
    return "waiting_app";
  }
  return "pending_dns";
}

export function buildEndpointFromForm(
  form: GpuInstanceFormSchema,
  record: GpuInstanceRecord,
  now: string,
): InstanceEndpointRecord | undefined {
  if (!form.endpointEnabled || !form.endpointName?.trim() || !form.endpointHostname?.trim()) {
    return undefined;
  }
  const status = deriveEndpointStatus(record, true);
  return {
    id: `ep-${record.id}-primary`,
    name: form.endpointName.trim(),
    hostname: form.endpointHostname.trim(),
    applicationPort: form.endpointApplicationPort ?? 8080,
    exposureType: form.endpointExposureType,
    backendProtocol: form.endpointBackendProtocol,
    tlsMode: form.endpointTlsMode,
    certificateId: form.endpointCertificateId,
    redirectHttps: form.endpointRedirectHttps,
    healthPath: form.endpointHealthPath,
    status,
    dnsVerified: false,
    createdAt: record.createdAt,
    updatedAt: now,
  };
}

export function mapAdditionalVolumes(
  form: GpuInstanceFormSchema,
): AttachedVolumeRecord[] {
  return form.additionalVolumes.map((v) => ({
    ...v,
    attachmentStatus: "attached" as const,
  }));
}

export function createActivityEvent(
  partial: Omit<InstanceActivityEvent, "id" | "timestamp" | "initiator"> & {
    timestamp?: string;
    initiator?: string;
  },
): InstanceActivityEvent {
  return {
    id: `act-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
    timestamp: partial.timestamp ?? new Date().toISOString(),
    initiator: partial.initiator ?? DEMO_USER,
    ...partial,
  };
}

export function seedInitialActivity(record: GpuInstanceRecord): InstanceActivityEvent[] {
  const events: InstanceActivityEvent[] = [
    createActivityEvent({
      category: "lifecycle",
      title: "Instance created",
      description: `Instance ${record.form.instanceName} was submitted.`,
      status: "success",
      timestamp: record.createdAt,
    }),
    createActivityEvent({
      category: "lifecycle",
      title: "Provisioning started",
      description: "GPU capacity and networking are being allocated.",
      status: "info",
      timestamp: record.createdAt,
    }),
  ];
  if (record.provisioning?.completedAt) {
    events.push(
      createActivityEvent({
        category: "lifecycle",
        title: "Provisioning completed",
        description: "Instance is ready for workloads.",
        status: "success",
        timestamp: record.provisioning.completedAt,
      }),
    );
  }
  if (record.status === "running") {
    events.push(
      createActivityEvent({
        category: "lifecycle",
        title: "Instance running",
        description: "Lifecycle status is Running.",
        status: "success",
      }),
    );
  }
  if (record.status === "stopped") {
    events.push(
      createActivityEvent({
        category: "lifecycle",
        title: "Instance stopped",
        description: "Instance is stopped.",
        status: "info",
      }),
    );
  }
  return events;
}

export function migrateGpuInstanceRecord(
  record: GpuInstanceRecord,
  gpuVramGb = 48,
  ramGb = 64,
): GpuInstanceRecord {
  const now = record.updatedAt ?? record.createdAt;
  const telemetry =
    record.telemetry ??
    createTelemetrySnapshot(record.id, gpuVramGb * (record.form.gpuQuantity || 1), ramGb);
  const runtimeVolumes =
    record.runtimeVolumes ??
    mapAdditionalVolumes(record.form);
  const endpoints = record.endpoints ?? [];
  const primary = buildEndpointFromForm(record.form, record, now);
  const mergedEndpoints =
    endpoints.length > 0
      ? endpoints
      : primary
        ? [primary]
        : [];
  const activity =
    record.activity?.length ? record.activity : seedInitialActivity(record);

  return {
    ...record,
    updatedAt: now,
    telemetry,
    runtimeVolumes,
    endpoints: mergedEndpoints,
    activity,
    lifecycleBusy: record.lifecycleBusy ?? false,
  };
}

export function getInstanceDisplayName(record: GpuInstanceRecord): string {
  const name = record.form.displayName?.trim();
  return name || record.form.instanceName;
}

export function appendActivityToRecord(
  record: GpuInstanceRecord,
  event: Omit<InstanceActivityEvent, "id" | "timestamp" | "initiator"> & {
    timestamp?: string;
    initiator?: string;
  },
): GpuInstanceRecord {
  const next = createActivityEvent(event);
  return {
    ...record,
    updatedAt: next.timestamp,
    activity: [next, ...(record.activity ?? [])],
  };
}

export function patchRecord(
  record: GpuInstanceRecord,
  patch: Partial<GpuInstanceRecord>,
): GpuInstanceRecord {
  return {
    ...record,
    ...patch,
    updatedAt: new Date().toISOString(),
  };
}