/** Wall-clock demo duration per Managed AI workload stage (ingest / profile / deploy). */
export const MANAGED_AI_STAGE_MS = 30_000;

export const MANAGED_AI_PROFILE_QUEUE_MS = 3_000;

export const MANAGED_AI_STAGE_DURATIONS = {
  ingestion: MANAGED_AI_STAGE_MS,
  deployment: MANAGED_AI_STAGE_MS,
  queue: MANAGED_AI_PROFILE_QUEUE_MS,
  profiling: MANAGED_AI_STAGE_MS - MANAGED_AI_PROFILE_QUEUE_MS,
  scan: 3_200,
} as const;