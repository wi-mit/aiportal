import type { NotebookEnvVar } from "./environment-variables";
import { serializeEnvironmentVariablesForAdapter } from "./environment-variables";

/**
 * Internal configuration model for Notebook create/update.
 */
export type NotebookConfiguration = {
  name: string;
  description?: string;
  projectId: string;
  workspaceRef: string;
  serviceSkuId: string;
  notebookImageId: string;
  gpuNodeTypeId: string;
  gpuCount: number;
  vcpuCount: number;
  memoryMiB: number;
  environmentVariables: NotebookEnvVar[];
  optionalStorage?: {
    mode: "platform-default" | "custom";
    sizeGiB?: number;
  };
};

export type PlatformNotebookPayload = Record<string, unknown>;

export function toNotebookConfigurationFromForm(
  input: NotebookConfiguration,
): NotebookConfiguration {
  return input;
}

export function toPlatformNotebookPayload(
  config: NotebookConfiguration,
): PlatformNotebookPayload {
  return {
    _adapter: "notebook-platform-v1",
    name: config.name,
    description: config.description,
    workspaceRef: config.workspaceRef,
    serviceSkuId: config.serviceSkuId,
    notebookImageId: config.notebookImageId,
    gpuNodeTypeId: config.gpuNodeTypeId,
    gpuCount: config.gpuCount,
    vcpuCount: config.vcpuCount,
    memoryMiB: config.memoryMiB,
    environmentVariables: serializeEnvironmentVariablesForAdapter(config.environmentVariables),
    optionalStorage: config.optionalStorage,
  };
}

export function mapPlatformNotebookStatus(
  externalStatus: string | undefined,
): "provisioning" | "running" | "stopped" | "failed" | undefined {
  if (!externalStatus) {
    return undefined;
  }
  const normalized = externalStatus.toLowerCase();
  if (normalized.includes("success") || normalized === "deployed") {
    return "stopped";
  }
  if (normalized.includes("run")) {
    return "running";
  }
  if (normalized.includes("fail")) {
    return "failed";
  }
  if (normalized.includes("provision")) {
    return "provisioning";
  }
  return undefined;
}