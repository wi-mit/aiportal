import { getComputeShape } from "@/components/main/compute/catalog/compute-shapes";
import { getNotebookEnvironment } from "./catalog-adapters";
import { compartmentLabelForJob, normalizeMlJobRecord } from "./migrate-job-record";
import type { MlJobRecord, MlJobStatus } from "../mock/types";

export type MlJobSortKey =
  | "name"
  | "jobType"
  | "framework"
  | "compute"
  | "compartment"
  | "createdAt"
  | "status";

export interface MlJobListFilters {
  search: string;
  status: MlJobStatus | "all";
  jobType: MlJobRecord["jobType"] | "all";
  framework: string | "all";
  compartmentId: string | "all";
}

export function frameworkLabelForJob(job: MlJobRecord): string {
  const env = getNotebookEnvironment(job.config.environmentId);
  if (!env) {
    return "—";
  }
  return env.frameworkVersion ?? env.name;
}

export function computeLabelForJob(job: MlJobRecord): string {
  const shape = getComputeShape(job.config.shapeId);
  return shape?.displayName ?? job.config.shapeId;
}

export function filterMlJobs(jobs: MlJobRecord[], filters: MlJobListFilters): MlJobRecord[] {
  const q = filters.search.trim().toLowerCase();
  return jobs.filter((job) => {
    if (q && !job.name.toLowerCase().includes(q) && !job.id.toLowerCase().includes(q)) {
      return false;
    }
    if (filters.status !== "all" && job.status !== filters.status) {
      return false;
    }
    if (filters.jobType !== "all" && job.jobType !== filters.jobType) {
      return false;
    }
    if (filters.compartmentId !== "all" && job.compartmentId !== filters.compartmentId) {
      return false;
    }
    if (filters.framework !== "all") {
      const fw = frameworkLabelForJob(job).toLowerCase();
      if (!fw.includes(filters.framework.toLowerCase())) {
        return false;
      }
    }
    return true;
  });
}

function sortValue(job: MlJobRecord, key: MlJobSortKey): string | number {
  switch (key) {
    case "name":
      return job.name.toLowerCase();
    case "jobType":
      return job.jobType;
    case "framework":
      return frameworkLabelForJob(job).toLowerCase();
    case "compute":
      return computeLabelForJob(job).toLowerCase();
    case "compartment":
      return compartmentLabelForJob(job).toLowerCase();
    case "createdAt":
      return new Date(job.createdAt).getTime();
    case "status":
      return job.status;
  }
}

export function sortMlJobs(
  jobs: MlJobRecord[],
  key: MlJobSortKey,
  direction: "asc" | "desc",
): MlJobRecord[] {
  const factor = direction === "asc" ? 1 : -1;
  return [...jobs].sort((a, b) => {
    const left = sortValue(a, key);
    const right = sortValue(b, key);
    if (left < right) return -1 * factor;
    if (left > right) return 1 * factor;
    return 0;
  });
}

export function countMlJobsByStatus(jobs: MlJobRecord[]) {
  return {
    total: jobs.length,
    running: jobs.filter((j) => j.status === "running" || j.status === "preparing").length,
    completed: jobs.filter((j) => j.status === "completed").length,
    failed: jobs.filter((j) => j.status === "failed").length,
  };
}

export function migrateStoredMlJobs(raw: unknown): MlJobRecord[] {
  if (!Array.isArray(raw)) {
    return [];
  }
  return raw.map(normalizeMlJobRecord).filter(Boolean) as MlJobRecord[];
}