import {
  getNotebookComputePlan,
  getNotebookEnvironment,
  getNotebookServiceSku,
} from "../mock/catalog";
import type { NotebookRecord } from "../mock/types";
import { projectPrimaryLabel } from "../../projects/lib/display";
import { resolveProjectContext } from "./records";
import { formatMemoryCustomer } from "./memory";

export type NotebookDeploymentStatus = "provisioning" | "succeeded" | "failed";

export function notebookDeploymentStatus(record: NotebookRecord): NotebookDeploymentStatus {
  if (record.provisioning?.failed || record.status === "failed") {
    return "failed";
  }
  if (record.status === "provisioning" || record.status === "starting") {
    return "provisioning";
  }
  return "succeeded";
}

export function notebookOverviewFields(record: NotebookRecord) {
  const env = getNotebookEnvironment(record.environmentId);
  const plan = getNotebookComputePlan(record.computePlanId);
  const sku = getNotebookServiceSku(record.serviceSkuId);
  const project = resolveProjectContext(record.projectId);

  return {
    technicalName: record.technicalName,
    computeInstanceRef: record.computeInstanceRef,
    serviceSkuLabel: sku?.label ?? record.serviceSkuId,
    serviceType: record.serviceType,
    projectDisplay: projectPrimaryLabel(project),
    workspaceName: record.workspaceName,
    projectId: record.projectId,
    imageName: env?.name ?? record.environmentId,
    gpuType: plan?.gpuModel ?? "—",
    gpuCount: record.gpuCount,
    vcpuCount: record.vcpuCount,
    memoryDisplay: formatMemoryCustomer(record.memoryMiB),
    memoryMiB: record.memoryMiB,
    notebookImageId: record.notebookImageId,
    gpuNodeTypeId: record.gpuNodeTypeId,
    resourceId: record.id,
    workspaceId: record.workspaceId,
    serviceSkuId: record.serviceSkuId,
    createdAt: record.createdAt,
    updatedAt: record.updatedAt,
    deployment: notebookDeploymentStatus(record),
    runtimeStatus: record.status,
  };
}