import { readJsonStorage, writeJsonStorage } from "../../gpu-instances/lib/storage";

export const ML_JOBS_STORAGE_KEY = "ml-service:jobs";

export const ML_JOBS_STORAGE_EVENT = "ml-service-storage";

export function readMlJobsFromStorage<T>(fallback: T): T {
  return readJsonStorage(ML_JOBS_STORAGE_KEY, fallback);
}

export function writeMlJobsToStorage<T>(value: T): void {
  writeJsonStorage(ML_JOBS_STORAGE_KEY, value, { notify: false });
  if (typeof window !== "undefined") {
    window.dispatchEvent(
      new CustomEvent(ML_JOBS_STORAGE_EVENT, { detail: ML_JOBS_STORAGE_KEY }),
    );
  }
}