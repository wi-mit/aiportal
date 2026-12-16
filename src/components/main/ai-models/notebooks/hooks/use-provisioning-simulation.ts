"use client";

import { useCallback, useEffect, useRef } from "react";
import { NOTEBOOK_PROVISIONING_STAGES } from "../mock/types";
import { NOTEBOOK_STORAGE_KEYS, readJsonStorage, writeJsonStorage } from "../lib/storage";
import { useNotebooksStore } from "./use-notebooks-store";
import {
  PROVISIONING_FINAL_PAUSE_MS,
  pickPersistedProvisioningMeta,
  resolveProvisioningStageMs,
} from "@/lib/provisioning-demo-timing";

const FINAL_PAUSE_MS = PROVISIONING_FINAL_PAUSE_MS;
const STAGE_COUNT = NOTEBOOK_PROVISIONING_STAGES.length;

interface ProvisioningSimOptions {
  notebookId: string;
  stageMs?: number;
}

export function useNotebookProvisioningSimulation({
  notebookId,
  stageMs: stageMsOverride,
}: ProvisioningSimOptions) {
  const { setProvisioningState, updateStatus, appendActivity, getNotebook } =
    useNotebooksStore();
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const sequenceRef = useRef<string | null>(null);
  const getNotebookRef = useRef(getNotebook);
  getNotebookRef.current = getNotebook;
  const stageMsRef = useRef(
    stageMsOverride ??
      resolveProvisioningStageMs("standard", STAGE_COUNT),
  );
  stageMsRef.current =
    stageMsOverride ??
    getNotebookRef.current(notebookId)?.provisioning?.stageMs ??
    stageMsRef.current;

  const storageKey = `${NOTEBOOK_STORAGE_KEYS.provisioningPrefix}${notebookId}`;

  const persist = useCallback(
    (stageIndex: number, failed: boolean) => {
      const existing = getNotebookRef.current(notebookId)?.provisioning;
      const payload = {
        stageIndex,
        failed,
        ...pickPersistedProvisioningMeta(existing),
      };
      setProvisioningState(notebookId, payload);
      writeJsonStorage(storageKey, payload);
    },
    [notebookId, setProvisioningState, storageKey],
  );

  const clearTimer = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const complete = useCallback(() => {
    const notebook = getNotebookRef.current(notebookId);
    if (!notebook || notebook.status === "running" || notebook.status === "failed") {
      clearTimer();
      sequenceRef.current = null;
      return;
    }

    clearTimer();
    sequenceRef.current = null;
    const completedAt = new Date().toISOString();
    persist(STAGE_COUNT, false);
    updateStatus(notebookId, "running", {
      workspaceReadiness: "ready",
      provisioning: {
        stageIndex: STAGE_COUNT,
        failed: false,
        completedAt,
        ...pickPersistedProvisioningMeta(notebook.provisioning),
      },
    });
    appendActivity(notebookId, {
      title: "Notebook marked ready",
      description: "Workspace preview is available. Live JupyterLab integration pending.",
      status: "success",
    });
  }, [appendActivity, clearTimer, notebookId, persist, updateStatus]);

  const completeRef = useRef(complete);
  completeRef.current = complete;

  const persistRef = useRef(persist);
  persistRef.current = persist;

  const runSequence = useCallback(
    (fromIndex: number) => {
      clearTimer();

      const advance = (fromStageIndex: number) => {
        const notebook = getNotebookRef.current(notebookId);
        if (!notebook || notebook.status === "running" || notebook.status === "failed") {
          sequenceRef.current = null;
          return;
        }

        if (fromStageIndex >= STAGE_COUNT) {
          timerRef.current = setTimeout(() => {
            completeRef.current();
          }, FINAL_PAUSE_MS);
          return;
        }

        timerRef.current = setTimeout(() => {
          const nextIndex = fromStageIndex + 1;
          persistRef.current(nextIndex, false);
          if (nextIndex >= STAGE_COUNT) {
            timerRef.current = setTimeout(() => {
              completeRef.current();
            }, FINAL_PAUSE_MS);
            return;
          }
          advance(nextIndex);
        }, stageMsRef.current);
      };

      advance(fromIndex);
    },
    [clearTimer, notebookId],
  );

  useEffect(() => {
    const notebook = getNotebookRef.current(notebookId);
    if (!notebook) {
      return;
    }

    if (notebook.status === "running" || notebook.status === "failed") {
      return;
    }

    if (sequenceRef.current === notebookId && timerRef.current !== null) {
      return;
    }

    const saved = readJsonStorage<{ stageIndex: number; failed: boolean } | null>(
      storageKey,
      null,
    );

    if (saved?.failed || notebook.provisioning?.failed) {
      return;
    }

    if (saved && notebook.provisioning?.stageIndex == null) {
      setProvisioningState(notebookId, saved);
    }

    let startIndex = saved?.stageIndex ?? notebook.provisioning?.stageIndex ?? 0;

    if (startIndex >= STAGE_COUNT) {
      sequenceRef.current = notebookId;
      completeRef.current();
      return;
    }

    startIndex = Math.min(startIndex, STAGE_COUNT - 1);

    if (notebook.status === "provisioning") {
      sequenceRef.current = notebookId;
      runSequence(startIndex);
    }

    return () => {
      clearTimer();
      if (sequenceRef.current === notebookId) {
        sequenceRef.current = null;
      }
    };
  }, [clearTimer, notebookId, runSequence, setProvisioningState, storageKey]);

  const retry = useCallback(() => {
    clearTimer();
    sequenceRef.current = null;
    const stageMs = getNotebookRef.current(notebookId)?.provisioning?.stageMs;
    setProvisioningState(notebookId, {
      stageIndex: 0,
      failed: false,
      ...(stageMs != null ? { stageMs } : {}),
    });
    updateStatus(notebookId, "provisioning", { workspaceReadiness: "preparing" });
    sequenceRef.current = notebookId;
    runSequence(0);
  }, [clearTimer, notebookId, runSequence, setProvisioningState, updateStatus]);

  return { retry };
}