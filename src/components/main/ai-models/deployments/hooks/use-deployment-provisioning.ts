"use client";

import { useCallback, useEffect, useRef } from "react";
import { DEPLOYMENT_PROVISIONING_STAGES } from "../mock/types";
import {
  AI_DEPLOYMENT_STORAGE_KEYS,
  readJsonStorage,
  writeJsonStorage,
} from "../lib/storage";
import { useAiDeploymentsStore } from "./use-ai-deployments-store";
import {
  PROVISIONING_FINAL_PAUSE_MS,
  pickPersistedProvisioningMeta,
  resolveProvisioningStageMs,
} from "@/lib/provisioning-demo-timing";

const FINAL_PAUSE_MS = PROVISIONING_FINAL_PAUSE_MS;
const FAIL_DEMO_STAGE = 3;
const STAGE_COUNT = DEPLOYMENT_PROVISIONING_STAGES.length;

export function useDeploymentProvisioning({
  deploymentId,
  demoFailure = false,
  stageMs: stageMsOverride,
}: {
  deploymentId: string;
  demoFailure?: boolean;
  stageMs?: number;
}) {
  const {
    setProvisioningState,
    finalizeDeploymentSuccess,
    getDeployment,
    updateDeployment,
  } = useAiDeploymentsStore();

  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const sequenceRef = useRef<string | null>(null);
  const getDeploymentRef = useRef(getDeployment);
  getDeploymentRef.current = getDeployment;
  const stageMsRef = useRef(
    stageMsOverride ??
      resolveProvisioningStageMs("standard", STAGE_COUNT),
  );
  stageMsRef.current =
    stageMsOverride ??
    getDeploymentRef.current(deploymentId)?.provisioning?.stageMs ??
    stageMsRef.current;

  const storageKey = `${AI_DEPLOYMENT_STORAGE_KEYS.provisioningPrefix}${deploymentId}`;

  const persist = useCallback(
    (stageIndex: number, failed: boolean, failureMessage?: string) => {
      const existing = getDeploymentRef.current(deploymentId)?.provisioning;
      const state = {
        stageIndex,
        failed,
        ...(failureMessage ? { failureMessage } : {}),
        ...pickPersistedProvisioningMeta(existing),
      };
      setProvisioningState(deploymentId, state);
      writeJsonStorage(storageKey, state);
    },
    [deploymentId, setProvisioningState, storageKey],
  );

  const clearTimer = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const complete = useCallback(() => {
    clearTimer();
    sequenceRef.current = null;
    persist(STAGE_COUNT, false);
    finalizeDeploymentSuccess(deploymentId);
  }, [clearTimer, deploymentId, finalizeDeploymentSuccess, persist]);

  const fail = useCallback(
    (stageIndex: number) => {
      clearTimer();
      sequenceRef.current = null;
      persist(stageIndex, true, "Capacity reservation failed.");
      updateDeployment(deploymentId, { status: "failed" });
    },
    [clearTimer, deploymentId, persist, updateDeployment],
  );

  const demoFailureRef = useRef(demoFailure);
  demoFailureRef.current = demoFailure;

  const completeRef = useRef(complete);
  completeRef.current = complete;

  const failRef = useRef(fail);
  failRef.current = fail;

  const persistRef = useRef(persist);
  persistRef.current = persist;

  const runSequence = useCallback(
    (fromIndex: number) => {
      clearTimer();

      const advance = (index: number) => {
        const deployment = getDeploymentRef.current(deploymentId);
        if (!deployment || deployment.status === "running" || deployment.status === "failed") {
          sequenceRef.current = null;
          return;
        }

        if (demoFailureRef.current && index === FAIL_DEMO_STAGE) {
          failRef.current(index);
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

  const retry = useCallback(() => {
    clearTimer();
    sequenceRef.current = null;
    const stageMs = getDeploymentRef.current(deploymentId)?.provisioning?.stageMs;
    const base = { stageIndex: 0, failed: false, ...(stageMs != null ? { stageMs } : {}) };
    writeJsonStorage(storageKey, base);
    updateDeployment(deploymentId, {
      status: "provisioning",
      provisioning: base,
    });
    sequenceRef.current = deploymentId;
    runSequence(0);
  }, [clearTimer, deploymentId, runSequence, storageKey, updateDeployment]);

  useEffect(() => {
    const deployment = getDeploymentRef.current(deploymentId);
    if (!deployment) {
      return;
    }

    if (deployment.status === "running" || deployment.status === "failed") {
      return;
    }

    if (sequenceRef.current === deploymentId && timerRef.current !== null) {
      return;
    }

    const saved = readJsonStorage<{
      stageIndex: number;
      failed: boolean;
    } | null>(storageKey, null);

    if (saved?.failed) {
      return;
    }

    let startIndex =
      saved?.stageIndex ?? deployment.provisioning?.stageIndex ?? 0;

    if (startIndex >= STAGE_COUNT) {
      sequenceRef.current = deploymentId;
      completeRef.current();
      return;
    }

    startIndex = Math.min(startIndex, STAGE_COUNT - 1);

    if (deployment.status === "provisioning") {
      sequenceRef.current = deploymentId;
      runSequence(startIndex);
    }

    return () => {
      clearTimer();
      if (sequenceRef.current === deploymentId) {
        sequenceRef.current = null;
      }
    };
    // Intentionally only deploymentId — store updates must not clear stage timers.
  }, [deploymentId, clearTimer, runSequence, storageKey]);

  return { retry };
}
