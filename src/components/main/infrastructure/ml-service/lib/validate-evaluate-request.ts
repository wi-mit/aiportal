import { z } from "zod";
import { primaryDatasetId, resolveMlEvaluationTask } from "./evaluation-eligibility";
import type { MlJobRecord, MlJobStatus } from "../mock/types";
import { CUSTOMER_SUPPORT_TEXT_DATASET_ID } from "./support-text-examples";

const jobConfigSchema = z.object({
  codeTemplateId: z.string().optional(),
  trainingDatasetId: z.string().optional(),
  evaluationDatasetId: z.string().optional(),
  validationDatasetId: z.string().optional(),
});

const evaluateBodySchema = z.object({
  task: z.literal("text-classification"),
  inputText: z.string(),
  exampleId: z.string().optional(),
  artifactId: z.string().min(1),
  artifactName: z.string().min(1),
  jobStatus: z.string(),
  jobConfig: jobConfigSchema,
});

export type EvaluateRequestBody = z.infer<typeof evaluateBodySchema>;

export function parseEvaluateRequestBody(value: unknown): EvaluateRequestBody {
  return evaluateBodySchema.parse(value);
}

/** Server-side eligibility from client-supplied job snapshot (local ML job store is browser-only). */
export function assertTextClassificationEvaluateAllowed(body: EvaluateRequestBody): void {
  const pseudoJob = {
    config: {
      codeTemplateId: body.jobConfig.codeTemplateId,
      trainingDatasetId: body.jobConfig.trainingDatasetId,
      evaluationDatasetId: body.jobConfig.evaluationDatasetId,
      validationDatasetId: body.jobConfig.validationDatasetId,
    },
    jobType: "training",
    status: body.jobStatus,
  } as Pick<MlJobRecord, "config" | "jobType" | "status"> as MlJobRecord;

  const task = resolveMlEvaluationTask(pseudoJob);
  if (task !== "text-classification") {
    throw new Error("unsupported_task");
  }

  const datasetId = primaryDatasetId(pseudoJob);
  if (datasetId !== CUSTOMER_SUPPORT_TEXT_DATASET_ID) {
    throw new Error("unsupported_dataset");
  }

  const status = body.jobStatus as MlJobStatus;
  if (status !== "completed" && status !== "stopped") {
    throw new Error("job_not_ready");
  }
}