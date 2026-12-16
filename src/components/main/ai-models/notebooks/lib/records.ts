import { MOCK_ORGANIZATION } from "@/components/main/infrastructure/gpu-instances/mock/catalog";
import { HARDCODED_JUPYTER_DEMO_PUBLIC_URL } from "@/lib/notebooks/jupyter-demo-constants";
import { loadPersistedProjects } from "../../projects/lib/storage";
import type { NotebookProject } from "../../projects/mock/types";
import { getNotebookComputePlan, getNotebookEnvironment, getNotebookServiceSku, getStorageOption } from "../mock/catalog";
import type {
  NotebookActivityEvent,
  NotebookFormSnapshot,
  NotebookRecord,
} from "../mock/types";
import type { NotebookFormValues } from "./schema";
import { toPlatformNotebookPayload, type NotebookConfiguration } from "./notebook-platform-adapter";

export function isoNow() {
  return new Date().toISOString();
}

export function formatDisplayDate(iso: string) {
  try {
    return new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "Asia/Dubai",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function createActivityEvent(
  partial: Omit<NotebookActivityEvent, "id" | "timestamp">,
): NotebookActivityEvent {
  return {
    id: `act-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    timestamp: isoNow(),
    ...partial,
  };
}

function loadProjects(): NotebookProject[] {
  return loadPersistedProjects();
}

export function resolveProjectContext(projectId: string) {
  const project = loadProjects().find((p) => p.id === projectId);
  return (
    project ?? {
      id: projectId,
      workspaceName: "unknown-ws",
      organizationId: MOCK_ORGANIZATION.id,
      workspaceId: "ws-unknown",
      regionId: "aiportal-dso-dubai",
      status: "active" as const,
      labels: {},
      annotations: {},
      source: "mock" as const,
      createdAt: isoNow(),
      updatedAt: isoNow(),
    }
  );
}

export function formToSnapshot(values: NotebookFormValues, project?: ReturnType<typeof resolveProjectContext>): NotebookFormSnapshot {
  const env = getNotebookEnvironment(values.environmentId);
  const ctx = project ?? resolveProjectContext(values.projectId);
  return {
    technicalName: values.technicalName.trim(),
    displayName: values.displayName?.trim() || undefined,
    description: values.description?.trim() || undefined,
    projectId: values.projectId,
    workspaceId: ctx.workspaceId,
    workspaceName: ctx.workspaceName,
    serviceSkuId: values.serviceSkuId,
    notebookImageId: env?.notebookImageId ?? values.environmentId,
    regionId: values.regionId,
    environmentId: values.environmentId,
    computeMode: values.computeMode,
    computeType: values.computeType,
    computePlanId: values.computePlanId || values.gpuNodeTypeId,
    gpuOfferingId: values.gpuOfferingId?.trim() || undefined,
    gpuNodeTypeId: values.gpuNodeTypeId,
    gpuCount: values.gpuCount,
    vcpuCount: values.vcpuCount,
    memoryMiB: values.memoryMiB,
    environmentVariables: values.environmentVariables,
    storageMode: values.storageMode,
    workspaceStorageGb:
      values.storageMode === "platform-default" ? 50 : values.workspaceStorageGb,
    autoStopEnabled: values.autoStopEnabled,
    idleTimeoutMinutes: values.idleTimeoutMinutes,
    fqdn: values.fqdn?.trim() || undefined,
    servicePort: values.servicePort,
    securityGroupId: values.securityGroupId?.trim() || undefined,
    fileShareId: values.fileShareId?.trim() || undefined,
    sshKeyIds: values.sshKeyIds?.length ? [...values.sshKeyIds] : undefined,
    accessPrincipals: values.accessPrincipals?.length
      ? values.accessPrincipals.map((p) => ({ ...p }))
      : undefined,
    tags: values.tags?.length ? [...values.tags] : undefined,
  };
}

export function formToNotebookConfiguration(values: NotebookFormValues): NotebookConfiguration {
  const snap = formToSnapshot(values);
  return {
    name: snap.technicalName,
    description: snap.description,
    projectId: snap.projectId,
    workspaceRef: snap.workspaceId,
    serviceSkuId: snap.serviceSkuId,
    notebookImageId: snap.notebookImageId,
    gpuNodeTypeId: snap.gpuNodeTypeId,
    gpuCount: snap.gpuCount,
    vcpuCount: snap.vcpuCount,
    memoryMiB: snap.memoryMiB,
    environmentVariables: snap.environmentVariables,
    optionalStorage:
      snap.storageMode === "custom"
        ? { mode: "custom", sizeGiB: snap.workspaceStorageGb }
        : { mode: "platform-default" },
  };
}

export function buildNotebookRecord(values: NotebookFormValues, id: string): NotebookRecord {
  const now = isoNow();
  const project = resolveProjectContext(values.projectId);
  const storage =
    values.storageMode === "custom" ? getStorageOption(values.workspaceStorageGb) : undefined;
  const form = formToSnapshot(values, project);
  const sku = getNotebookServiceSku(values.serviceSkuId);
  const adapterPayload = toPlatformNotebookPayload(formToNotebookConfiguration(values));

  const activity: NotebookActivityEvent[] = [
    createActivityEvent({
      title: "Notebook created",
      description: "Configuration submitted for provisioning.",
      status: "info",
      actor: "You",
    }),
    createActivityEvent({
      title: "Adapter payload prepared",
      description: `Platform adapter mapping recorded (${String(adapterPayload._adapter)}).`,
      status: "info",
    }),
    createActivityEvent({
      title: "Provisioning started",
      description: "Workspace setup has begun.",
      status: "info",
    }),
    createActivityEvent({
      title: "JupyterLab workspace linked",
      description: `Notebook access URL: ${HARDCODED_JUPYTER_DEMO_PUBLIC_URL}`,
      status: "info",
    }),
  ];

  return {
    id,
    technicalName: form.technicalName,
    displayName: form.displayName,
    description: form.description,
    organizationId: MOCK_ORGANIZATION.id,
    projectId: form.projectId,
    workspaceId: form.workspaceId,
    workspaceName: form.workspaceName,
    serviceSkuId: form.serviceSkuId,
    serviceType: sku?.serviceType ?? "Jupyter Notebook",
    notebookImageId: form.notebookImageId,
    regionId: form.regionId,
    environmentId: form.environmentId,
    computeMode: form.computeMode,
    computeType: form.computeType,
    computePlanId: form.computePlanId,
    gpuNodeTypeId: form.gpuNodeTypeId,
    gpuCount: form.gpuCount,
    vcpuCount: form.vcpuCount,
    memoryMiB: form.memoryMiB,
    environmentVariables: form.environmentVariables,
    workspaceStorageGb: form.workspaceStorageGb,
    storageMode: form.storageMode,
    storagePolicy: storage?.retentionPolicy ?? "platform-default",
    autoStopEnabled: form.autoStopEnabled,
    idleTimeoutMinutes: form.idleTimeoutMinutes,
    status: "provisioning",
    workspaceReadiness: "preparing",
    provisioning: { stageIndex: 0, failed: false },
    createdAt: now,
    updatedAt: now,
    activity,
    form,
  };
}

export function notebookGpusAssigned(notebook: NotebookRecord): number {
  if (notebook.status === "deleting") {
    return 0;
  }
  return notebook.gpuCount ?? getNotebookComputePlan(notebook.computePlanId)?.gpuQuantity ?? 0;
}

export function displayNameFor(notebook: NotebookRecord) {
  return notebook.displayName || notebook.technicalName;
}