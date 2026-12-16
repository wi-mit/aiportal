import { SEED_ML_JOBS } from "../mock/seed";
import type { MlJobRecord } from "../mock/types";
import { normalizeMlJobRecord } from "./migrate-job-record";

const REMOVED_IMAGE_DATASET_ID = "ds-product-damage-images";
const REMOVED_IMAGE_TEMPLATE_ID = "tpl-image-classification";

/** Drops legacy vision/image jobs from persisted lists. */
export function isRemovedImageMlJob(job: MlJobRecord): boolean {
  const cfg = job.config;
  return (
    cfg.codeTemplateId === REMOVED_IMAGE_TEMPLATE_ID ||
    cfg.trainingDatasetId === REMOVED_IMAGE_DATASET_ID ||
    cfg.validationDatasetId === REMOVED_IMAGE_DATASET_ID ||
    cfg.evaluationDatasetId === REMOVED_IMAGE_DATASET_ID ||
    job.id === "mljob-vision-finetune-v2" ||
    job.id === "mljob-diffusion-finetune"
  );
}

/** Last occurrence wins — repairs corrupted localStorage rows with duplicate IDs. */
export function dedupeMlJobsById(jobs: MlJobRecord[]): MlJobRecord[] {
  const byId = new Map<string, MlJobRecord>();
  for (const job of jobs) {
    if (job?.id) {
      byId.set(job.id, job);
    }
  }
  return [...byId.values()];
}

function withoutImageJobs(jobs: MlJobRecord[]): MlJobRecord[] {
  return jobs.filter((job) => !isRemovedImageMlJob(job));
}

/** Ensures bundled seed jobs exist without overwriting user records that share an ID. */
export function mergeMlJobsWithSeeds(stored: MlJobRecord[]): MlJobRecord[] {
  const deduped = withoutImageJobs(dedupeMlJobsById(stored));
  const ids = new Set(deduped.map((job) => job.id));
  const missingSeeds = SEED_ML_JOBS.filter((seed) => !ids.has(seed.id));
  return dedupeMlJobsById([...deduped, ...missingSeeds]);
}

export function normalizeMlJobsList(raw: unknown): MlJobRecord[] {
  if (!Array.isArray(raw)) {
    return [...SEED_ML_JOBS];
  }
  const mapped = raw
    .map((item) => normalizeMlJobRecord(item))
    .filter(Boolean) as MlJobRecord[];
  if (!mapped.length) {
    return [...SEED_ML_JOBS];
  }
  return mergeMlJobsWithSeeds(mapped);
}