import { readJsonStorage, writeJsonStorage } from "../../notebooks/lib/storage";
import { SEED_PROJECTS } from "../mock/seed";

export const PROJECT_STORAGE_KEY = "ai-models:notebook-projects:v2";
const LEGACY_PROJECT_STORAGE_KEY = "ai-models:notebook-projects:v1";

export function loadPersistedProjects() {
  const v2 = readJsonStorage<unknown[] | null>(PROJECT_STORAGE_KEY, null);
  const legacy = readJsonStorage<unknown[] | null>(LEGACY_PROJECT_STORAGE_KEY, null);
  const hadPersisted = Boolean(v2?.length || legacy?.length);
  if (hadPersisted) {
    writeJsonStorage(PROJECT_STORAGE_KEY, SEED_PROJECTS);
  }
  return SEED_PROJECTS;
}