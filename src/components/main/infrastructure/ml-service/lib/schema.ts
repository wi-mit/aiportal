import { DEMO_COMPARTMENT_ID, DEMO_REGION_ID } from "@/lib/demo-tenancy";
import { z } from "zod";
import type { MlJobConfiguration, MlJobRecord, MlJobType } from "../mock/types";

export const ML_JOB_WIZARD_STEPS = [
  "basic",
  "environment",
  "dataset",
  "compute",
  "review",
] as const;

export type MlJobWizardStepId = (typeof ML_JOB_WIZARD_STEPS)[number];

export const ML_PLATFORM_CPU_SHAPE_ID = "platform-managed-cpu";

export const mlJobTypeIds = ["training", "fine_tuning", "evaluation"] as const;

export const mlCodeSourceTypes = ["template", "git", "upload"] as const;
export const mlDataSourceTypes = ["sample", "file_system"] as const;
export const mlOutputTypes = ["platform_managed", "file_system"] as const;
export const mlComputeTypes = ["cpu", "gpu"] as const;

export const mlJobStepFieldMap: Record<MlJobWizardStepId, (keyof MlJobFormValues)[]> = {
  basic: ["name", "compartmentId", "jobType", "displayName", "description"],
  environment: [
    "environmentId",
    "codeSourceType",
    "entryCommand",
    "gitUrl",
    "baseModelId",
  ],
  dataset: [
    "dataSourceType",
    "trainingDatasetId",
    "evaluationDatasetId",
    "outputDestinationType",
    "fileSystemId",
  ],
  compute: ["computeType", "shapeId", "epochs", "batchSize", "learningRate"],
  review: ["termsAccepted"],
};

export interface MlJobFormValues {
  name: string;
  displayName: string;
  compartmentId: string;
  regionId: string;
  jobType: MlJobType;
  description: string;
  experimentId: string;
  environmentId: string;
  codeSourceType: (typeof mlCodeSourceTypes)[number];
  codeTemplateId: string;
  gitUrl: string;
  gitBranch: string;
  gitSubdirectory: string;
  entryScript: string;
  uploadFileName: string;
  entryCommand: string;
  baseModelId: string;
  dataSourceType: (typeof mlDataSourceTypes)[number];
  trainingDatasetId: string;
  validationDatasetId: string;
  evaluationDatasetId: string;
  fileSystemId: string;
  datasetDirectory: string;
  outputDestinationType: (typeof mlOutputTypes)[number];
  outputDirectory: string;
  outputFileSystemId: string;
  enableCheckpoints: boolean;
  checkpointIntervalEpochs: number;
  computeType: (typeof mlComputeTypes)[number];
  shapeId: string;
  epochs: number;
  batchSize: number;
  learningRate: string;
  maxRuntimeHours: number;
  workerCount: number;
  termsAccepted: boolean;
}

export function buildDefaultMlJobFormValues(
  compartmentId: string = DEMO_COMPARTMENT_ID,
): MlJobFormValues {
  return {
    name: "",
    displayName: "",
    compartmentId,
    regionId: DEMO_REGION_ID,
    jobType: "training",
    description: "",
    experimentId: "",
    environmentId: "pytorch",
    codeSourceType: "template",
    codeTemplateId: "tpl-text-classification",
    gitUrl: "",
    gitBranch: "main",
    gitSubdirectory: "",
    entryScript: "train.py",
    uploadFileName: "",
    entryCommand: "python train.py",
    baseModelId: "",
    dataSourceType: "sample",
    trainingDatasetId: "ds-support-text",
    validationDatasetId: "",
    evaluationDatasetId: "",
    fileSystemId: "",
    datasetDirectory: "/data",
    outputDestinationType: "platform_managed",
    outputDirectory: "/outputs/ml-job",
    outputFileSystemId: "",
    enableCheckpoints: true,
    checkpointIntervalEpochs: 5,
    computeType: "gpu",
    shapeId: "VM.H200.2gpu",
    epochs: 10,
    batchSize: 32,
    learningRate: "0.0001",
    maxRuntimeHours: 24,
    workerCount: 1,
    termsAccepted: false,
  };
}

export function buildFormValuesFromJob(
  job: Pick<MlJobRecord, "name" | "displayName" | "compartmentId" | "config">,
): MlJobFormValues {
  const base = buildDefaultMlJobFormValues(job.compartmentId);
  const config = job.config;
  const runtime = config.runtime ?? {};

  return {
    ...base,
    name: `${job.name}-clone`,
    displayName: config.displayName ?? job.displayName ?? "",
    description: config.description ?? "",
    experimentId: config.experimentId ?? "",
    jobType: config.jobType,
    environmentId: config.environmentId,
    codeSourceType: config.codeSourceType,
    codeTemplateId: config.codeTemplateId ?? base.codeTemplateId,
    gitUrl: config.gitUrl ?? "",
    gitBranch: config.gitBranch ?? base.gitBranch,
    gitSubdirectory: config.gitSubdirectory ?? "",
    entryScript: config.entryScript ?? base.entryScript,
    uploadFileName: config.uploadFileName ?? "",
    entryCommand: config.entryCommand,
    baseModelId: config.baseModelId ?? "",
    dataSourceType:
      config.dataSourceType === "external" ? "sample" : config.dataSourceType,
    trainingDatasetId: config.trainingDatasetId ?? "",
    validationDatasetId: config.validationDatasetId ?? "",
    evaluationDatasetId: config.evaluationDatasetId ?? "",
    fileSystemId: config.fileSystemId ?? "",
    datasetDirectory: config.datasetDirectory ?? base.datasetDirectory,
    outputDestinationType: config.outputDestinationType,
    outputDirectory: config.outputDirectory ?? base.outputDirectory,
    outputFileSystemId: config.outputFileSystemId ?? "",
    computeType: config.computeType,
    shapeId: config.shapeId,
    epochs: runtime.epochs ?? base.epochs,
    batchSize: runtime.batchSize ?? base.batchSize,
    learningRate: runtime.learningRate ?? base.learningRate,
    maxRuntimeHours: runtime.maxRuntimeHours ?? base.maxRuntimeHours,
    workerCount: runtime.workerCount ?? base.workerCount,
    enableCheckpoints: runtime.enableCheckpoints ?? base.enableCheckpoints,
    checkpointIntervalEpochs:
      runtime.checkpointIntervalEpochs ?? base.checkpointIntervalEpochs,
    regionId: config.regionId ?? base.regionId,
    termsAccepted: false,
  };
}

export function formValuesToJobConfig(values: MlJobFormValues): MlJobConfiguration {
  return {
    jobType: values.jobType,
    displayName: values.displayName.trim() || undefined,
    description: values.description.trim() || undefined,
    experimentId: values.experimentId.trim() || undefined,
    environmentId: values.environmentId,
    codeSourceType: values.codeSourceType,
    codeTemplateId: values.codeTemplateId || undefined,
    gitUrl: values.gitUrl.trim() || undefined,
    gitBranch: values.gitBranch.trim() || undefined,
    entryScript: values.entryScript.trim() || undefined,
    gitSubdirectory: values.gitSubdirectory.trim() || undefined,
    uploadFileName: values.uploadFileName.trim() || undefined,
    entryCommand: values.entryCommand.trim(),
    baseModelId: values.baseModelId || undefined,
    dataSourceType: values.dataSourceType,
    trainingDatasetId: values.trainingDatasetId || undefined,
    validationDatasetId: values.validationDatasetId || undefined,
    evaluationDatasetId: values.evaluationDatasetId || undefined,
    fileSystemId: values.fileSystemId || undefined,
    datasetDirectory: values.datasetDirectory.trim() || undefined,
    outputDestinationType: values.outputDestinationType,
    outputDirectory: values.outputDirectory.trim() || undefined,
    outputFileSystemId: values.outputFileSystemId || undefined,
    computeType: values.computeType,
    shapeId:
      values.computeType === "cpu" && !values.shapeId
        ? ML_PLATFORM_CPU_SHAPE_ID
        : values.shapeId,
    regionId: values.regionId,
    runtime: {
      epochs: values.epochs,
      batchSize: values.batchSize,
      learningRate: values.learningRate,
      maxRuntimeHours: values.maxRuntimeHours,
      workerCount: values.workerCount,
      enableCheckpoints: values.enableCheckpoints,
      checkpointIntervalEpochs: values.checkpointIntervalEpochs,
    },
    termsAccepted: values.termsAccepted,
  };
}

export function createMlJobFormSchema() {
  return z.object({
    name: z.string().min(1),
    compartmentId: z.string().min(1),
    jobType: z.enum(mlJobTypeIds),
    environmentId: z.string().min(1),
    entryCommand: z.string().min(1),
    shapeId: z.string().min(1),
    termsAccepted: z.boolean().optional(),
  });
}

export type MlJobFormSchema = ReturnType<typeof createMlJobFormSchema>;