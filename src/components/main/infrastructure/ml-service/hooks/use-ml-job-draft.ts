"use client";

import { useCallback } from "react";
import type { MlJobDraftPayload } from "../mock/types";
import type { MlJobFormValues, MlJobWizardStepId } from "../lib/schema";
import {
  clearMlJobDraft,
  readMlJobDraft,
  writeMlJobDraft,
} from "../lib/draft-storage";

export function useMlJobDraft() {
  const loadDraft = useCallback((): MlJobDraftPayload | null => readMlJobDraft(), []);

  const saveDraft = useCallback(
    (values: MlJobFormValues, step: MlJobWizardStepId, furthestStepIndex: number) => {
      writeMlJobDraft({
        values,
        step,
        furthestStepIndex,
        savedAt: new Date().toISOString(),
      });
    },
    [],
  );

  const clearDraft = useCallback(() => clearMlJobDraft(), []);

  return { loadDraft, saveDraft, clearDraft };
}