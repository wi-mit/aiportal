import { readJsonStorage, writeJsonStorage } from "../../gpu-instances/lib/storage";
import type { MlJobDraftPayload } from "../mock/types";

export const ML_JOB_DRAFT_STORAGE_KEY = "ml-service:create-draft:v3";

export function readMlJobDraft(): MlJobDraftPayload | null {
  return readJsonStorage<MlJobDraftPayload | null>(ML_JOB_DRAFT_STORAGE_KEY, null);
}

export function writeMlJobDraft(payload: MlJobDraftPayload): void {
  writeJsonStorage(ML_JOB_DRAFT_STORAGE_KEY, payload, { notify: false });
}

export function clearMlJobDraft(): void {
  if (typeof window === "undefined") {
    return;
  }
  window.localStorage.removeItem(ML_JOB_DRAFT_STORAGE_KEY);
}