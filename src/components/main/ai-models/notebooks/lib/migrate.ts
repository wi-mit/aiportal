import { SEED_PROJECTS } from "../../projects/mock/seed";
import { NOTEBOOK_SEED_DESCRIPTIONS } from "../mock/seed";
import { DEMO_COMPARTMENT_ID, normalizeCompartmentId } from "@/lib/demo-tenancy";
import { getNotebookComputePlan, getNotebookEnvironment } from "../mock/catalog";
import { gibToMib } from "./memory";
import type { LegacyNotebookRecord, NotebookRecord } from "../mock/types";
import { buildNotebookRecord } from "./records";
import { defaultNotebookFormValues, migrateNotebookFormValues, type NotebookFormValues } from "./schema";

function isLegacyRecord(value: unknown): value is LegacyNotebookRecord {
  if (!value || typeof value !== "object") {
    return false;
  }
  const record = value as Record<string, unknown>;
  return (
    typeof record.name === "string" &&
    typeof record.projectId === "string" &&
    !("technicalName" in record)
  );
}

function legacyComputeIdToPlan(computeId: string, environmentId: string) {
  if (computeId === "cpu") {
    return "cpu-standard";
  }
  if (computeId === "h100") {
    return "gpu-h100";
  }
  if (environmentId === "data") {
    return "cpu-standard";
  }
  return "gpu-l40s";
}

function legacyEnvironmentId(id: string) {
  if (id === "data") {
    return "python";
  }
  return id;
}

function migrateLegacy(record: LegacyNotebookRecord): NotebookRecord {
  const environmentId = legacyEnvironmentId(record.environmentId);
  const computePlanId = legacyComputeIdToPlan(record.computeId, record.environmentId);
  const plan = getNotebookComputePlan(computePlanId);
  const planType = computePlanId.startsWith("gpu") ? "gpu" : "cpu";
  const values = migrateNotebookFormValues({
    ...defaultNotebookFormValues,
    technicalName: record.name,
    projectId: normalizeCompartmentId(record.projectId || SEED_PROJECTS[0]?.id),
    environmentId,
    computeType: planType,
    computePlanId,
    gpuNodeTypeId: plan?.gpuNodeTypeId ?? defaultNotebookFormValues.gpuNodeTypeId,
    gpuCount: plan?.gpuQuantity ?? (planType === "gpu" ? 1 : 0),
    vcpuCount: plan?.vcpu ?? defaultNotebookFormValues.vcpuCount,
    memoryMiB: plan?.memoryMiB ?? defaultNotebookFormValues.memoryMiB,
    workspaceStorageGb: record.storageGb,
    autoStopEnabled: true,
    idleTimeoutMinutes: 60,
    termsAccepted: true,
  } satisfies Partial<NotebookFormValues>);
  const built = buildNotebookRecord(values, record.id);
  return applySeedDescription({
    ...built,
    status: record.status === "starting" ? "starting" : record.status,
    workspaceReadiness: record.status === "running" ? "ready" : "unavailable",
    createdAt: record.createdAt,
    updatedAt: record.createdAt,
    provisioning:
      record.status === "running"
        ? { stageIndex: 5, failed: false, completedAt: record.createdAt }
        : undefined,
    activity: [
      {
        id: `act-migrated-${record.id}`,
        title: "Migrated notebook record",
        description: "Imported from an earlier demo format.",
        timestamp: record.createdAt,
        status: "info",
      },
      ...built.activity,
    ],
  });
}

function resolveNotebookDescription(record: NotebookRecord): string | undefined {
  const explicit =
    record.description?.trim() || record.form?.description?.trim() || undefined;
  return explicit ?? NOTEBOOK_SEED_DESCRIPTIONS[record.id];
}

function applySeedDescription(record: NotebookRecord): NotebookRecord {
  const description = resolveNotebookDescription(record);
  if (!description || description === record.description) {
    return record;
  }
  return { ...record, description };
}

function enrichModernRecord(record: NotebookRecord): NotebookRecord {
  if (record.projectId && record.notebookImageId) {
    return applySeedDescription(record);
  }
  const plan = getNotebookComputePlan(record.computePlanId);
  const env = getNotebookEnvironment(record.environmentId);
  const values = migrateNotebookFormValues({
    ...defaultNotebookFormValues,
    ...record.form,
    technicalName: record.technicalName,
    displayName: record.displayName,
    description: record.description,
    projectId: normalizeCompartmentId(
      record.projectId ?? record.form?.projectId ?? DEMO_COMPARTMENT_ID,
    ),
    environmentId: record.environmentId,
    computePlanId: record.computePlanId,
    computeType: record.computeType,
    gpuNodeTypeId: record.gpuNodeTypeId ?? plan?.gpuNodeTypeId ?? "NVIDIA-A10",
    gpuCount: record.gpuCount ?? plan?.gpuQuantity ?? (record.computeType === "gpu" ? 1 : 0),
    vcpuCount: record.vcpuCount ?? plan?.vcpu ?? 4,
    memoryMiB: record.memoryMiB ?? plan?.memoryMiB ?? gibToMib(16),
    workspaceStorageGb: record.workspaceStorageGb,
    autoStopEnabled: record.autoStopEnabled,
    idleTimeoutMinutes: record.idleTimeoutMinutes,
    storageMode: record.storageMode ?? "platform-default",
    serviceSkuId: record.serviceSkuId ?? record.form?.serviceSkuId,
    environmentVariables: record.environmentVariables ?? record.form?.environmentVariables ?? [],
  } satisfies Partial<NotebookFormValues>);
  const rebuilt = buildNotebookRecord(values, record.id);
  return {
    ...rebuilt,
    status: record.status,
    workspaceReadiness: record.workspaceReadiness,
    provisioning: record.provisioning,
    createdAt: record.createdAt,
    updatedAt: record.updatedAt,
    activity: record.activity.length ? record.activity : rebuilt.activity,
    displayName: record.displayName,
    description: resolveNotebookDescription(record) ?? rebuilt.description,
  };
}

export function normalizeNotebookRecords(raw: unknown): NotebookRecord[] {
  if (!Array.isArray(raw)) {
    return [];
  }
  return raw.map((item) =>
    isLegacyRecord(item) ? migrateLegacy(item) : enrichModernRecord(item as NotebookRecord),
  );
}