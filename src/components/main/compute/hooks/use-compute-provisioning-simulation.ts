"use client";

import { useCallback, useEffect, useRef } from "react";
import {
  COMPUTE_PROVISIONING_STAGES,
  type ComputeProvisioningStageId,
} from "../mock/types";
import {
  PROVISIONING_FINAL_PAUSE_MS,
  pickPersistedProvisioningMeta,
} from "@/lib/provisioning-demo-timing";
import { resolveComputeProvisioningStageMs } from "../lib/provisioning-demo-timing";
import { COMPUTE_STORAGE_KEYS, readJsonStorage, writeJsonStorage } from "../lib/storage";
import { getComputeShape } from "../catalog/compute-shapes";
import {
  createComputeTelemetrySnapshot,
  estimateGpuVramTotalGb,
} from "../lib/instance-telemetry";
import { useComputeStore } from "./use-compute-store";

const FINAL_PAUSE_MS = PROVISIONING_FINAL_PAUSE_MS;
const FAIL_DEMO_STAGE = 2;
const NETWORKING_STAGE_INDEX = COMPUTE_PROVISIONING_STAGES.indexOf(
  "networking" satisfies ComputeProvisioningStageId,
);
const STAGE_COUNT = COMPUTE_PROVISIONING_STAGES.length;

function mockPublicIp() {
  return `203.0.113.${Math.floor(Math.random() * 200) + 10}`;
}

interface ComputeProvisioningSimOptions {
  instanceId: string;
  demoFailure?: boolean;
  stageMs?: number;
}

export function useComputeProvisioningSimulation({
  instanceId,
  demoFailure = false,
  stageMs = resolveComputeProvisioningStageMs("standard"),
}: ComputeProvisioningSimOptions) {
  const {
    setProvisioningState,
    updateInstanceStatus,
    updateInstance,
    recordActivity,
    getInstance,
  } = useComputeStore();
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const sequenceRef = useRef<string | null>(null);
  const getInstanceRef = useRef(getInstance);
  getInstanceRef.current = getInstance;
  const stageMsRef = useRef(stageMs);
  stageMsRef.current = stageMs;

  const storageKey = `${COMPUTE_STORAGE_KEYS.provisioningPrefix}${instanceId}`;

  const persist = useCallback(
    (stageIndex: number, failed: boolean, failureMessage?: string) => {
      const existing = getInstanceRef.current(instanceId)?.provisioning;
      const state = {
        stageIndex,
        failed,
        ...(failureMessage ? { failureMessage } : {}),
        ...pickPersistedProvisioningMeta(existing),
      };
      setProvisioningState(instanceId, state);
      writeJsonStorage(storageKey, state);
    },
    [instanceId, setProvisioningState, storageKey],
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
    const instance = getInstanceRef.current(instanceId);
    const completedAt = new Date().toISOString();

    const hasReadyEvent = instance?.activity?.some((e) =>
      e.summary.toLowerCase().includes("instance ready"),
    );

    updateInstanceStatus(instanceId, "RUNNING", {
      provisioning: {
        stageIndex: STAGE_COUNT,
        failed: false,
        completedAt,
        ...pickPersistedProvisioningMeta(instance?.provisioning),
      },
      network: instance
        ? {
            ...instance.network,
            publicIpv4: instance.form.assignPublicIpv4
              ? instance.network.publicIpv4 ?? mockPublicIp()
              : undefined,
          }
        : undefined,
    });

    if (!hasReadyEvent) {
      recordActivity(instanceId, {
        type: "lifecycle",
        summary: "Instance ready",
        detail: "Demo data only; NFS mounts were not applied on a live host.",
      });
    }

    const latest = getInstanceRef.current(instanceId);
    if (latest) {
      const shape = getComputeShape(latest.form.shapeId);
      const vram = estimateGpuVramTotalGb(shape);
      const ram = shape?.memoryGB ?? 64;
      updateInstance(instanceId, (row) => ({
        ...row,
        telemetry: createComputeTelemetrySnapshot(instanceId, vram, ram),
      }));
    }
  }, [
    clearTimer,
    instanceId,
    persist,
    recordActivity,
    updateInstance,
    updateInstanceStatus,
  ]);

  const fail = useCallback(
    (stageIndex: number, failureMessage?: string) => {
      clearTimer();
      sequenceRef.current = null;
      const message = failureMessage ?? "Provisioning could not complete at this stage.";
      persist(stageIndex, true, message);
      const existing = getInstanceRef.current(instanceId)?.provisioning;
      updateInstanceStatus(instanceId, "FAILED", {
        provisioning: {
          stageIndex,
          failed: true,
          failureMessage: message,
          ...pickPersistedProvisioningMeta(existing),
        },
      });
    },
    [clearTimer, instanceId, persist, updateInstanceStatus],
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
        const instance = getInstanceRef.current(instanceId);
        if (
          !instance ||
          instance.lifecycleStatus === "RUNNING" ||
          instance.lifecycleStatus === "FAILED"
        ) {
          sequenceRef.current = null;
          return;
        }

        if (demoFailureRef.current && index === FAIL_DEMO_STAGE) {
          failRef.current(
            index,
            "Demo failure while checking capacity. Retry when you are ready.",
          );
          return;
        }

        if (index >= STAGE_COUNT) {
          timerRef.current = setTimeout(() => {
            completeRef.current();
          }, FINAL_PAUSE_MS);
          return;
        }

        if (index === NETWORKING_STAGE_INDEX) {
          updateInstance(instanceId, (row) => ({
            ...row,
            network: {
              ...row.network,
              privateIpv4: row.network.privateIpv4 || `10.24.${Math.floor(Math.random() * 180) + 10}.${Math.floor(Math.random() * 180) + 10}`,
            },
          }));
        }

        persistRef.current(index, false);

        timerRef.current = setTimeout(() => {
          advance(index + 1);
        }, stageMsRef.current);
      };

      advance(fromIndex);
    },
    [clearTimer, instanceId, updateInstance],
  );

  const retry = useCallback(() => {
    clearTimer();
    sequenceRef.current = null;
    const existing = getInstanceRef.current(instanceId)?.provisioning;
    const resetProvisioning = {
      stageIndex: 0,
      failed: false,
      ...pickPersistedProvisioningMeta(existing),
    };
    writeJsonStorage(storageKey, resetProvisioning);
    updateInstanceStatus(instanceId, "PROVISIONING", {
      provisioning: resetProvisioning,
    });
    sequenceRef.current = instanceId;
    runSequence(0);
  }, [clearTimer, instanceId, runSequence, storageKey, updateInstanceStatus]);

  useEffect(() => {
    const instance = getInstanceRef.current(instanceId);
    if (!instance) {
      return;
    }

    if (instance.lifecycleStatus === "RUNNING" || instance.lifecycleStatus === "FAILED") {
      return;
    }

    if (sequenceRef.current === instanceId && timerRef.current !== null) {
      return;
    }

    const saved = readJsonStorage<{ stageIndex: number; failed: boolean } | null>(
      storageKey,
      null,
    );

    if (saved?.failed) {
      return;
    }

    let startIndex = saved?.stageIndex ?? instance.provisioning?.stageIndex ?? 0;

    if (startIndex >= STAGE_COUNT) {
      sequenceRef.current = instanceId;
      completeRef.current();
      return;
    }

    startIndex = Math.min(startIndex, STAGE_COUNT - 1);

    if (instance.lifecycleStatus === "PROVISIONING") {
      sequenceRef.current = instanceId;
      runSequence(startIndex);
    }

    return () => {
      clearTimer();
      if (sequenceRef.current === instanceId) {
        sequenceRef.current = null;
      }
    };
  }, [clearTimer, instanceId, runSequence, storageKey]);

  return { retry };
}