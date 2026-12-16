import { DEMO_COMPARTMENT_ID, DEMO_REGION_ID } from "@/lib/demo-tenancy";
import type { MlJobConfiguration, MlJobRecord, MlJobStatus } from "../mock/types";

interface SeedRow {
  id: string;
  name: string;
  legacyWorkspace: string;
  status: MlJobStatus;
  createdAt: string;
  startedAt?: string;
  completedAt?: string;
  failureMessage?: string;
}

const SEED_ROWS: SeedRow[] = [
  {
    id: "mljob-arabic-llm-pretrain",
    name: "arabic-llm-pretrain",
    legacyWorkspace: "ML Sandbox",
    status: "running",
    createdAt: "2026-03-05T14:30:00.000Z",
    startedAt: "2026-03-05T14:45:00.000Z",
  },
  {
    id: "mljob-fraud-detector-batch",
    name: "fraud-detector-batch",
    legacyWorkspace: "Production Assistants",
    status: "completed",
    createdAt: "2026-02-28T11:02:00.000Z",
    startedAt: "2026-02-28T11:05:00.000Z",
    completedAt: "2026-03-01T04:12:00.000Z",
  },
  {
    id: "mljob-support-classifier",
    name: "customer-support-classifier",
    legacyWorkspace: "Production Assistants",
    status: "completed",
    createdAt: "2026-02-20T09:10:00.000Z",
    startedAt: "2026-02-20T09:12:00.000Z",
    completedAt: "2026-02-21T02:40:00.000Z",
  },
  {
    id: "mljob-embedding-cluster",
    name: "embedding-cluster",
    legacyWorkspace: "user1-ws",
    status: "queued",
    createdAt: "2026-02-20T08:45:00.000Z",
  },
  {
    id: "mljob-graph-neural-exp",
    name: "graph-neural-exp",
    legacyWorkspace: "GITEX Production",
    status: "stopped",
    createdAt: "2026-01-30T10:00:00.000Z",
    startedAt: "2026-01-30T10:08:00.000Z",
    completedAt: "2026-01-31T06:30:00.000Z",
  },
  {
    id: "mljob-rag-eval-suite",
    name: "rag-eval-suite",
    legacyWorkspace: "ML Sandbox",
    status: "completed",
    createdAt: "2026-01-18T13:55:00.000Z",
    startedAt: "2026-01-18T14:00:00.000Z",
    completedAt: "2026-01-19T09:20:00.000Z",
  },
];

const LEGACY_COMPARTMENT_MAP: Record<string, string> = {
  "GITEX Production": DEMO_COMPARTMENT_ID,
  "ML Sandbox": "ml-sandbox",
  "Production Assistants": "prod-assistants",
  "user1-ws": "ml-sandbox",
  "vision-lab-ws": "ml-sandbox",
};

export function buildJobFixtureConfig(jobId: string, jobName: string): MlJobConfiguration {
  const presets: Record<string, Partial<MlJobConfiguration>> = {
    "mljob-arabic-llm-pretrain": {
      jobType: "training",
      environmentId: "pytorch",
      trainingDatasetId: "ds-arabic-corpus",
      shapeId: "VM.H200.4gpu",
      codeTemplateId: "tpl-llm-finetune",
    },
    "mljob-fraud-detector-batch": {
      jobType: "training",
      environmentId: "tensorflow",
      trainingDatasetId: "ds-fraud-transactions",
      shapeId: "VM.H200.2gpu",
      codeTemplateId: "tpl-text-classification",
    },
    "mljob-support-classifier": {
      jobType: "fine_tuning",
      environmentId: "pytorch",
      trainingDatasetId: "ds-support-text",
      shapeId: "VM.H200.1gpu",
      codeTemplateId: "tpl-text-classification",
      baseModelId: "bert-base-text",
      displayName: "Customer Support Classifier",
    },
    "mljob-embedding-cluster": {
      jobType: "training",
      environmentId: "pytorch",
      trainingDatasetId: "ds-embedding-eval",
      shapeId: "VM.H200.1gpu",
      codeTemplateId: "tpl-embedding-train",
    },
    "mljob-graph-neural-exp": {
      jobType: "training",
      environmentId: "python",
      trainingDatasetId: "ds-fraud-transactions",
      shapeId: "VM.H200.2gpu",
    },
    "mljob-rag-eval-suite": {
      jobType: "evaluation",
      environmentId: "pytorch",
      evaluationDatasetId: "ds-embedding-eval",
      shapeId: "VM.H200.2gpu",
      baseModelId: "llama-instruct-8b",
    },
  };

  const patch = presets[jobId] ?? {};
  return {
    jobType: patch.jobType ?? "training",
    environmentId: patch.environmentId ?? "pytorch",
    codeSourceType: "template",
    codeTemplateId: patch.codeTemplateId ?? "tpl-text-classification",
    entryCommand: "python train.py",
    baseModelId: patch.baseModelId,
    dataSourceType: "sample",
    trainingDatasetId: patch.trainingDatasetId,
    evaluationDatasetId: patch.evaluationDatasetId,
    outputDestinationType: "platform_managed",
    outputDirectory: `/outputs/${jobName}`,
    computeType: "gpu",
    shapeId: patch.shapeId ?? "VM.H200.2gpu",
    regionId: DEMO_REGION_ID,
    runtime: {
      epochs: patch.jobType === "evaluation" ? undefined : 12,
      batchSize: 32,
      learningRate: "0.0001",
      maxRuntimeHours: 48,
      workerCount: 1,
      enableCheckpoints: true,
      checkpointIntervalEpochs: 4,
    },
    displayName: patch.displayName ?? jobName,
  };
}

export function buildSeedMlJobs(): MlJobRecord[] {
  return SEED_ROWS.map((row) => {
    const compartmentId = LEGACY_COMPARTMENT_MAP[row.legacyWorkspace] ?? DEMO_COMPARTMENT_ID;
    const config = buildJobFixtureConfig(row.id, row.name);
    return {
      id: row.id,
      name: row.name,
      displayName: config.displayName,
      compartmentId,
      status: row.status,
      jobType: config.jobType,
      createdAt: row.createdAt,
      startedAt: row.startedAt,
      completedAt: row.completedAt,
      config,
      activity: [],
      failureMessage: row.failureMessage,
      progressStageIndex:
        row.status === "running" ? 4 : row.status === "completed" ? 6 : undefined,
    };
  });
}