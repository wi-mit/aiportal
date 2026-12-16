"use client";

import {
  AI_DEPLOYMENT_STORAGE_KEYS,
  readJsonStorage,
  removeJsonStorage,
  writeJsonStorage,
} from "../lib/storage";
import type { DeploymentWizardSchema } from "../lib/schema";

export function useDeploymentDraft() {
  const loadDraft = (): DeploymentWizardSchema | null =>
    readJsonStorage<DeploymentWizardSchema | null>(
      AI_DEPLOYMENT_STORAGE_KEYS.wizardDraft,
      null,
    );

  const saveDraft = (values: DeploymentWizardSchema) => {
    writeJsonStorage(AI_DEPLOYMENT_STORAGE_KEYS.wizardDraft, values);
  };

  const clearDraft = () => {
    removeJsonStorage(AI_DEPLOYMENT_STORAGE_KEYS.wizardDraft);
  };

  const hasDraft = () => Boolean(loadDraft());

  return { loadDraft, saveDraft, clearDraft, hasDraft };
}
