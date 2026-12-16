import type { MlJobRecord } from "../mock/types";
import { getMlSampleDataset } from "./sample-datasets";
import { getMlJobArtifacts } from "./job-demo-data";
import type {
  DemoEvaluationSample,
  EvaluateAvailability,
  MlEvaluationTask,
  MlModelArtifactRef,
} from "./evaluation-types";
import { ALL_DEMO_EVALUATION_SAMPLES, getSamplesForTask } from "./evaluation-fixtures";
import { CUSTOMER_SUPPORT_TEXT_DATASET_ID } from "./support-text-examples";
import {
  resolveEvaluateWorkspace,
  workspaceRequiresPreparedSamples,
} from "./evaluation-task-registry";

export function primaryDatasetId(job: MlJobRecord): string {
  return (
    job.config.trainingDatasetId ??
    job.config.evaluationDatasetId ??
    job.config.validationDatasetId ??
    ""
  );
}

export function resolveMlEvaluationTask(job: MlJobRecord): MlEvaluationTask {
  const dsId = primaryDatasetId(job);
  const dataset = getMlSampleDataset(dsId);
  const templateId = job.config.codeTemplateId;

  if (templateId === "tpl-embedding-train" || job.jobType === "evaluation") {
    const cat = dataset?.taskCategory;
    if (cat === "embedding") {
      return "dataset-evaluation";
    }
  }

  switch (dataset?.taskCategory) {
    case "text":
      return "text-classification";
    case "fraud":
      return "fraud-detection";
    case "llm":
      return "text-generation";
    case "embedding":
      return "dataset-evaluation";
    default:
      break;
  }

  if (templateId === "tpl-text-classification") {
    return "text-classification";
  }
  if (templateId === "tpl-llm-finetune") {
    return "text-generation";
  }

  return "unsupported";
}

export function resolveModelArtifactDisplayName(job: MlJobRecord): string {
  const map: Record<string, string> = {
    "customer-support-classifier": "support-classifier-v1",
    "fraud-detector-batch": "fraud-model-v2",
    "arabic-llm-pretrain": "arabic-lm-checkpoint",
    "rag-eval-suite": "embedding-eval-bundle",
  };
  return map[job.name] ?? `${job.name}-checkpoint`;
}

export function getMlJobModelArtifact(job: MlJobRecord): MlModelArtifactRef | null {
  const artifacts = getMlJobArtifacts(job);
  const checkpoint = artifacts.find((a) => a.type === "Model checkpoint");
  if (!checkpoint) {
    return null;
  }
  const name = resolveModelArtifactDisplayName(job);
  return {
    id: `${job.id}::${name}`,
    name,
    type: checkpoint.type,
  };
}

function jobMatchesSample(job: MlJobRecord, sample: DemoEvaluationSample): boolean {
  const dsId = primaryDatasetId(job);
  if (!sample.compatibleDatasetIds.includes(dsId)) {
    return false;
  }
  if (
    sample.compatibleTemplateIds?.length &&
    job.config.codeTemplateId &&
    !sample.compatibleTemplateIds.includes(job.config.codeTemplateId)
  ) {
    return false;
  }
  return true;
}

export function getEligibleSamplesForJob(
  job: MlJobRecord,
  task: MlEvaluationTask,
): DemoEvaluationSample[] {
  if (task === "unsupported" || task === "dataset-evaluation") {
    return [];
  }
  if (task === "text-classification" && primaryDatasetId(job) === CUSTOMER_SUPPORT_TEXT_DATASET_ID) {
    return [];
  }
  return getSamplesForTask(task).filter((s) => jobMatchesSample(job, s));
}

function evaluationWorkspaceReady(job: MlJobRecord, task: MlEvaluationTask): boolean {
  const workspace = resolveEvaluateWorkspace(job, task);
  if (workspace === "unsupported" || workspace === "dataset-evaluation") {
    return false;
  }
  if (!workspaceRequiresPreparedSamples(workspace)) {
    return true;
  }
  return getEligibleSamplesForJob(job, task).length > 0;
}

export function resolveEvaluateAvailability(job: MlJobRecord): EvaluateAvailability {
  const task = resolveMlEvaluationTask(job);
  const artifact = getMlJobModelArtifact(job);

  if (task === "unsupported") {
    return { kind: "unsupported" };
  }

  if (job.status === "queued" || job.status === "preparing" || job.status === "draft") {
    return { kind: "pending", reason: job.status === "preparing" ? "preparing" : "queued" };
  }

  if (job.status === "running" || job.status === "stopping") {
    return { kind: "running" };
  }

  if (job.status === "failed" || job.status === "cancelled") {
    return { kind: "failed", hasArtifact: Boolean(artifact), artifact };
  }

  if (job.status === "stopped") {
    if (!artifact) {
      return { kind: "stopped_without_artifact" };
    }
    if (task === "dataset-evaluation") {
      return { kind: "ready_dataset_only", task, artifact };
    }
    if (!evaluationWorkspaceReady(job, task)) {
      return { kind: "unsupported" };
    }
    return { kind: "stopped_with_artifact", task, artifact };
  }

  if (job.status === "completed") {
    if (!artifact) {
      return { kind: "no_artifact" };
    }
    if (task === "dataset-evaluation") {
      return { kind: "ready_dataset_only", task, artifact };
    }
    if (!evaluationWorkspaceReady(job, task)) {
      return { kind: "unsupported" };
    }
    return { kind: "ready", task, artifact };
  }

  return { kind: "unsupported" };
}

export function evaluationTaskLabelKey(task: MlEvaluationTask): string {
  const keys: Record<MlEvaluationTask, string> = {
    "image-classification": "imageClassification",
    "text-classification": "textClassification",
    "fraud-detection": "fraudDetection",
    "text-generation": "textGeneration",
    "dataset-evaluation": "datasetEvaluation",
    unsupported: "unsupported",
  };
  return keys[task];
}

export function listSamplesForJob(job: MlJobRecord): DemoEvaluationSample[] {
  const task = resolveMlEvaluationTask(job);
  if (task === "unsupported" || task === "dataset-evaluation") {
    return [];
  }
  return ALL_DEMO_EVALUATION_SAMPLES.filter((s) => jobMatchesSample(job, s));
}