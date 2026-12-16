import { getComputeShape } from "@/components/main/compute/catalog/compute-shapes";
import {
  environmentSupportsGpu,
  getMlEnvironmentFrameworkLabel,
  getNotebookEnvironment,
} from "./catalog-adapters";
import { getMlSampleDataset } from "./sample-datasets";
import type { MlJobFormValues } from "./schema";
import { ML_PLATFORM_CPU_SHAPE_ID } from "./schema";

export interface MlValidationIssue {
  field?: string;
  messageKey: string;
  blocking: boolean;
}

export function validateMlBasicStep(values: MlJobFormValues): MlValidationIssue[] {
  const issues: MlValidationIssue[] = [];
  if (!values.name?.trim()) {
    issues.push({ field: "name", messageKey: "nameRequired", blocking: true });
  }
  if (!values.compartmentId?.trim()) {
    issues.push({ field: "compartmentId", messageKey: "compartmentRequired", blocking: true });
  }
  if (!values.jobType) {
    issues.push({ field: "jobType", messageKey: "jobTypeRequired", blocking: true });
  }
  return issues;
}

export function validateMlEnvironmentStep(values: MlJobFormValues): MlValidationIssue[] {
  const issues: MlValidationIssue[] = [];
  if (!values.environmentId) {
    issues.push({ field: "environmentId", messageKey: "environmentRequired", blocking: true });
  }
  if (!values.entryCommand?.trim()) {
    issues.push({ field: "entryCommand", messageKey: "entryCommandRequired", blocking: true });
  }
  if (values.codeSourceType === "git" && !values.gitUrl?.trim()) {
    issues.push({ field: "gitUrl", messageKey: "gitUrlRequired", blocking: true });
  }
  if (
    (values.jobType === "fine_tuning" || values.jobType === "evaluation") &&
    !values.baseModelId
  ) {
    issues.push({ field: "baseModelId", messageKey: "baseModelRecommended", blocking: false });
  }
  return issues;
}

export function validateMlDatasetStep(values: MlJobFormValues): MlValidationIssue[] {
  const issues: MlValidationIssue[] = [];
  if (
    values.jobType !== "evaluation" &&
    values.dataSourceType === "sample" &&
    !values.trainingDatasetId
  ) {
    issues.push({ field: "trainingDatasetId", messageKey: "trainingDatasetRequired", blocking: true });
  }
  if (values.jobType === "evaluation" && !values.evaluationDatasetId) {
    issues.push({ field: "evaluationDatasetId", messageKey: "evaluationDatasetRequired", blocking: true });
  }
  if (values.dataSourceType === "file_system" && !values.fileSystemId) {
    issues.push({ field: "fileSystemId", messageKey: "fileSystemRequired", blocking: true });
  }
  if (!values.outputDestinationType) {
    issues.push({ field: "outputDestinationType", messageKey: "outputRequired", blocking: true });
  }
  const datasetId = values.trainingDatasetId ?? values.evaluationDatasetId;
  if (datasetId && values.jobType) {
    const ds = getMlSampleDataset(datasetId);
    if (ds && !ds.compatibleJobTypes.includes(values.jobType)) {
      issues.push({ messageKey: "datasetJobTypeMismatch", blocking: true });
    }
  }
  return issues;
}

export function validateMlComputeStep(values: MlJobFormValues): MlValidationIssue[] {
  const issues: MlValidationIssue[] = [];
  if (values.computeType === "gpu" && !values.shapeId) {
    issues.push({ field: "shapeId", messageKey: "shapeRequired", blocking: true });
  }
  if (values.computeType === "cpu" && !values.shapeId) {
    issues.push({ field: "shapeId", messageKey: "shapeRequired", blocking: true });
  }
  const env = values.environmentId ? getNotebookEnvironment(values.environmentId) : undefined;
  if (env && values.computeType === "gpu" && !environmentSupportsGpu(env)) {
    issues.push({ messageKey: "environmentGpuMismatch", blocking: true });
  }
  if (values.shapeId && values.shapeId !== ML_PLATFORM_CPU_SHAPE_ID) {
    const shape = getComputeShape(values.shapeId);
    if (shape && values.computeType === "cpu" && shape.gpuQuantity > 0) {
      issues.push({ messageKey: "cpuShapeMismatch", blocking: true });
    }
  }
  return issues;
}

export function summarizeMlFramework(values: MlJobFormValues): string {
  const env = values.environmentId ? getNotebookEnvironment(values.environmentId) : undefined;
  if (!env) {
    return "—";
  }
  return getMlEnvironmentFrameworkLabel(env);
}