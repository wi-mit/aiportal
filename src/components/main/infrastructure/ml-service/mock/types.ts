export type MlJobStatus =
  | "draft"
  | "queued"
  | "preparing"
  | "running"
  | "stopping"
  | "stopped"
  | "completed"
  | "failed"
  | "cancelled";

export type MlJobType = "training" | "fine_tuning" | "evaluation";

export type MlCodeSourceType = "template" | "git" | "upload";

export type MlDataSourceType = "sample" | "file_system" | "external";

export type MlOutputDestinationType = "platform_managed" | "file_system";

export type MlComputeType = "cpu" | "gpu";

export interface MlJobRuntimeSettings {
  epochs?: number;
  batchSize?: number;
  learningRate?: string;
  maxRuntimeHours?: number;
  workerCount?: number;
  checkpointIntervalEpochs?: number;
  enableCheckpoints?: boolean;
}

export interface MlJobConfiguration {
  jobType: MlJobType;
  displayName?: string;
  description?: string;
  experimentId?: string;
  environmentId: string;
  codeSourceType: MlCodeSourceType;
  codeTemplateId?: string;
  gitUrl?: string;
  gitBranch?: string;
  entryScript?: string;
  gitSubdirectory?: string;
  uploadFileName?: string;
  entryCommand: string;
  baseModelId?: string;
  dataSourceType: MlDataSourceType;
  trainingDatasetId?: string;
  validationDatasetId?: string;
  evaluationDatasetId?: string;
  fileSystemId?: string;
  datasetDirectory?: string;
  outputDestinationType: MlOutputDestinationType;
  outputDirectory?: string;
  outputFileSystemId?: string;
  computeType: MlComputeType;
  shapeId: string;
  runtime: MlJobRuntimeSettings;
  regionId: string;
  termsAccepted?: boolean;
}

export interface MlJobActivityEvent {
  id: string;
  timestamp: string;
  type: string;
  summary: string;
  detail?: string;
}

export interface MlJobProvisioningState {
  stageIndex: number;
  failed: boolean;
  stageMs?: number;
  demoPace?: "standard" | "fast" | "vip";
  completedAt?: string;
  errorMessage?: string;
}

export const ML_JOB_PROVISIONING_STAGES = [
  "validate",
  "prepare_compute",
  "connect_dataset",
  "init_environment",
  "running",
  "save_outputs",
  "completed",
] as const;

export type MlJobProvisioningStageId = (typeof ML_JOB_PROVISIONING_STAGES)[number];

export interface MlJobRecord {
  id: string;
  name: string;
  displayName?: string;
  compartmentId: string;
  pendingApproval?: import("@/lib/approval-requests/types").ResourcePendingApproval;
  /** @deprecated legacy seed field — migrated to compartmentId */
  workspace?: string;
  status: MlJobStatus;
  jobType: MlJobType;
  createdAt: string;
  startedAt?: string;
  completedAt?: string;
  config: MlJobConfiguration;
  activity: MlJobActivityEvent[];
  progressStageIndex?: number;
  provisioning?: MlJobProvisioningState;
  failureMessage?: string;
}

export interface MlJobDraftPayload {
  values: import("../lib/schema").MlJobFormValues;
  step: import("../lib/schema").MlJobWizardStepId;
  furthestStepIndex: number;
  savedAt: string;
}