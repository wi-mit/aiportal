import { isValidInstanceName } from "./instance-name";
import type { GpuInstanceFormSchema } from "./schema";
import { validateEnvironmentStep } from "./environment-configuration";
import { validateGpuStep } from "./gpu-configuration";

export interface VmStepValidationIssue {
  field: keyof GpuInstanceFormSchema;
  message: string;
}

export function validateBasicStep(values: GpuInstanceFormSchema): VmStepValidationIssue[] {
  const issues: VmStepValidationIssue[] = [];

  if (!values.instanceName.trim()) {
    issues.push({ field: "instanceName", message: "Instance name is required." });
  } else if (!isValidInstanceName(values.instanceName)) {
    issues.push({
      field: "instanceName",
      message: "Instance name does not meet naming requirements.",
    });
  }
  if (!values.regionId) {
    issues.push({ field: "regionId", message: "Select a deployment region." });
  }
  if (!values.projectId) {
    issues.push({ field: "projectId", message: "Select a project or workspace." });
  }

  return issues;
}

export function validateVmStep(values: GpuInstanceFormSchema): VmStepValidationIssue[] {
  return [
    ...validateBasicStep(values),
    ...validateGpuStep(values),
    ...validateEnvironmentStep(values),
  ];
}