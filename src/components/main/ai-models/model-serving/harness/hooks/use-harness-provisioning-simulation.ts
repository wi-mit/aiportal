"use client";

import { useCallback, useEffect, useRef } from "react";
import {
  PROVISIONING_FINAL_PAUSE_MS,
  pickPersistedProvisioningMeta,
  resolveProvisioningStageMs,
} from "@/lib/provisioning-demo-timing";
import {
  readJsonStorage,
  writeJsonStorage,
} from "@/components/main/infrastructure/gpu-instances/lib/storage";
import { HARNESS_PROVISIONING_STAGES } from "../mock/types";
import { HARNESS_STORAGE_KEYS } from "../lib/storage";
import { useHarnessDeploymentsStore } from "./use-harness-deployments-store";

const FINAL_PAUSE_MS = PROVISIONING_FINAL_PAUSE_MS;
const STAGE_COUNT = HARNESS_PROVISIONING_STAGES.length;

export function useHarnessProvisioningSimulation({
  deploymentId,
  stageMs: stageMsOverride,
}: {
  deploymentId: string;
  stageMs?: number;
}) {
  const {
    hydrated,
    setDeploymentProvisioningState,
    updateDeploymentRecord,
    getDeployment,
  } = useHarnessDeploymentsStore();

  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const sequenceRef = useRef<string | null>(null);
  const getDeploymentRef = useRef(getDeployment);
  getDeploymentRef.current = getDeployment;

  const stageMsRef = useRef(
    stageMsOverride ?? resolveProvisioningStageMs("standard", STAGE_COUNT),
  );
  stageMsRef.current =
    stageMsOverride ??
    getDeploymentRef.current(deploymentId)?.provisioning?.stageMs ??
    stageMsRef.current;

  const storageKey = `${HARNESS_STORAGE_KEYS.provisioningPrefix}${deploymentId}`;

  const persist = useCallback(
    (stageIndex: number, failed: boolean, failureMessage?: string) => {
      const existing = getDeploymentRef.current(deploymentId)?.provisioning;
      const state = {
        stageIndex,
        failed,
        ...(failureMessage ? { failureMessage } : {}),
        ...pickPersistedProvisioningMeta(existing),
        startedAt: existing?.startedAt ?? new Date().toISOString(),
      };
      setDeploymentProvisioningState(deploymentId, state);
      writeJsonStorage(storageKey, state);
    },
    [deploymentId, setDeploymentProvisioningState, storageKey],
  );

  const persistRef = useRef(persist);
  persistRef.current = persist;

  const clearTimer = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const completeRef = useRef(() => {});
  completeRef.current = () => {
    clearTimer();
    sequenceRef.current = null;
    const row = getDeploymentRef.current(deploymentId);
    if (!row || row.status === "running") {
      return;
    }
    const completedAt = new Date().toISOString();
    const prov = {
      stageIndex: STAGE_COUNT,
      failed: false,
      completedAt,
      ...pickPersistedProvisioningMeta(row.provisioning),
      startedAt: row.provisioning?.startedAt ?? completedAt,
    };
    setDeploymentProvisioningState(deploymentId, prov);
    writeJsonStorage(storageKey, prov);
    updateDeploymentRecord(deploymentId, {
      status: "running",
      provisioning: prov,
    });
  };

  const runSequence = useCallback(
    (fromIndex: number) => {
      clearTimer();

      const advance = (index: number) => {
        const row = getDeploymentRef.current(deploymentId);
        if (!row || row.status === "running" || row.status === "failed") {
          sequenceRef.current = null;
          return;
        }

        if (index >= STAGE_COUNT) {
          timerRef.current = setTimeout(() => {
            completeRef.current();
          }, FINAL_PAUSE_MS);
          return;
        }

        persistRef.current(index, false);
        timerRef.current = setTimeout(() => {
          advance(index + 1);
        }, stageMsRef.current);
      };

      advance(fromIndex);
    },
    [clearTimer, deploymentId],
  );

  const runSequenceRef = useRef(runSequence);
  runSequenceRef.current = runSequence;

  const retry = useCallback(() => {
    clearTimer();
    sequenceRef.current = null;
    const existing = getDeploymentRef.current(deploymentId)?.provisioning;
    const reset = {
      stageIndex: 0,
      failed: false,
      ...pickPersistedProvisioningMeta(existing),
      startedAt: existing?.startedAt ?? new Date().toISOString(),
    };
    writeJsonStorage(storageKey, reset);
    updateDeploymentRecord(deploymentId, {
      status: "provisioning",
      provisioning: reset,
    });
    sequenceRef.current = deploymentId;
    runSequence(0);
  }, [clearTimer, deploymentId, runSequence, storageKey, updateDeploymentRecord]);

  useEffect(() => {
    if (!hydrated) {
      return;
    }

    const row = getDeploymentRef.current(deploymentId);
    if (!row?.provisioning) {
      return;
    }

    if (row.status === "running" || row.status === "failed") {
      return;
    }

    if (sequenceRef.current === deploymentId && timerRef.current !== null) {
      return;
    }

    const saved = readJsonStorage<{ stageIndex: number; failed: boolean } | null>(
      storageKey,
      null,
    );

    if (saved?.failed || row.provisioning.failed) {
      return;
    }

    let startIndex = saved?.stageIndex ?? row.provisioning.stageIndex ?? 0;

    if (startIndex >= STAGE_COUNT) {
      sequenceRef.current = deploymentId;
      completeRef.current();
      return;
    }

    startIndex = Math.min(startIndex, STAGE_COUNT - 1);

    if (row.status === "provisioning") {
      sequenceRef.current = deploymentId;
      runSequenceRef.current(startIndex);
    }

    return () => {
      clearTimer();
      if (sequenceRef.current === deploymentId) {
        sequenceRef.current = null;
      }
    };
  }, [clearTimer, deploymentId, hydrated, storageKey]);

  return { retry };
}