"use client";

import { useCallback } from "react";
import { buildExampleNotebookFormValues } from "../lib/example-notebook-form-values";
import {
  migrateNotebookFormValues,
  migrateWizardStepId,
  NOTEBOOK_WIZARD_STEPS,
  type NotebookFormValues,
  type NotebookWizardStepId,
} from "../lib/schema";
import { NOTEBOOK_STORAGE_KEYS, readJsonStorage, writeJsonStorage } from "../lib/storage";

export interface NotebookWizardDraft {
  values: NotebookFormValues;
  step: NotebookWizardStepId;
  furthestStepIndex?: number;
}

const LAST_STEP_INDEX = NOTEBOOK_WIZARD_STEPS.length - 1;

function migrateDraft(raw: NotebookWizardDraft | null): NotebookWizardDraft | null {
  if (!raw?.values) {
    return null;
  }
  const step = migrateWizardStepId(raw.step);
  return {
    values: migrateNotebookFormValues(raw.values),
    step,
    furthestStepIndex:
      raw.furthestStepIndex != null
        ? Math.min(LAST_STEP_INDEX, Math.max(0, raw.furthestStepIndex))
        : undefined,
  };
}

export function useNotebookDraft() {
  const loadDraft = useCallback((): NotebookWizardDraft | null => {
    const raw = readJsonStorage<NotebookWizardDraft | null>(NOTEBOOK_STORAGE_KEYS.draft, null);
    return migrateDraft(raw);
  }, []);

  const saveDraft = useCallback((payload: NotebookWizardDraft) => {
    writeJsonStorage(NOTEBOOK_STORAGE_KEYS.draft, payload);
  }, []);

  const clearDraft = useCallback(() => {
    writeJsonStorage(NOTEBOOK_STORAGE_KEYS.draft, null);
  }, []);

  const loadOrDefault = useCallback((): NotebookWizardDraft => {
    const draft = loadDraft();
    if (draft) {
      return {
        ...draft,
        furthestStepIndex: draft.furthestStepIndex ?? 0,
      };
    }
    return {
      values: buildExampleNotebookFormValues(),
      step: "basic",
      furthestStepIndex: 0,
    };
  }, [loadDraft]);

  return { loadDraft, saveDraft, clearDraft, loadOrDefault };
}