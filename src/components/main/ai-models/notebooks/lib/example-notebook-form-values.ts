import type { NotebookFormValues } from "./schema";
import { defaultNotebookFormValues } from "./schema";
import { gibToMib } from "./memory";

/** Demo-ready defaults for the create wizard (fully editable). */
export function buildExampleNotebookFormValues(): NotebookFormValues {
  return {
    ...defaultNotebookFormValues,
    technicalName: "vision-lab",
    description: "Computer vision experiments using PyTorch.",
    environmentId: "pytorch",
    computeMode: "preset",
    computePlanId: "preset-nvidia-h200-141",
    gpuOfferingId: "nvidia-h200-141",
    gpuNodeTypeId: "nvidia-h200-141",
    gpuCount: 1,
    vcpuCount: 48,
    memoryMiB: gibToMib(192),
    computeType: "gpu",
    termsAccepted: false,
  };
}