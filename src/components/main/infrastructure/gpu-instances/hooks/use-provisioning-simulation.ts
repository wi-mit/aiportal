"use client";

import { useCallback, useEffect, useRef } from "react";
import { PROVISIONING_STAGES } from "../mock/types";
import { resolvePublicIpMode } from "../lib/network-configuration";
import { pickPersistedProvisioningMeta, PROVISIONING_FINAL_PAUSE_MS } from "@/lib/provisioning-demo-timing";
import { resolveProvisioningStageMs } from "../lib/provisioning-demo-timing";
import { readJsonStorage, STORAGE_KEYS, writeJsonStorage } from "../lib/storage";
import { useGpuInstancesStore } from "./use-gpu-instances-store";

const FINAL_PAUSE_MS = PROVISIONING_FINAL_PAUSE_MS;
const FAIL_DEMO_STAGE = 2;
const CONFIGURING_STAGE_INDEX = PROVISIONING_STAGES.indexOf("configuring");
const STAGE_COUNT = PROVISIONING_STAGES.length;

function mockPublicIp() {
  return `185.${Math.floor(Math.random() * 200) + 10}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 200) + 1}`;
}

function mockPrivateIp() {
  return `10.24.${Math.floor(Math.random() * 200) + 1}.${Math.floor(Math.random() * 200) + 10}`;
}

interface ProvisioningSimOptions {
  instanceId: string;
  demoFailure?: boolean;
  stageMs?: number;
}

export function useProvisioningSimulation({
  instanceId,
  demoFailure = false,
  stageMs = resolveProvisioningStageMs("standard"),
}: ProvisioningSimOptions) {
  const {
    setProvisioningState,
    updateInstanceStatus,
    updateInstance,
    recordActivity,
    getInstance,
  } = useGpuInstancesStore();
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const sequenceRef = useRef<string | null>(null);
  const getInstanceRef = useRef(getInstance);
  getInstanceRef.current = getInstance;
  const stageMsRef = useRef(stageMs);
  stageMsRef.current = stageMs;

  const storageKey = `${STORAGE_KEYS.provisioningPrefix}${instanceId}`;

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

  const assignPrivateIpIfNeeded = useCallback(() => {
    const instance = getInstanceRef.current(instanceId);
    if (!instance?.privateIp) {
      updateInstance(instanceId, (record) => ({
        ...record,
        privateIp: mockPrivateIp(),
      }));
    }
  }, [instanceId, updateInstance]);

  const complete = useCallback(() => {
    clearTimer();
    sequenceRef.current = null;
    persist(STAGE_COUNT, false);
    const instance = getInstanceRef.current(instanceId);
    const publicMode = instance ? resolvePublicIpMode(instance.form) : "NONE";
    const completedAt = new Date().toISOString();

    const hasProvisionComplete = instance?.activity?.some((e) =>
      e.title.toLowerCase().includes("provisioning completed"),
    );

    updateInstanceStatus(instanceId, "running", {
      provisioning: {
        stageIndex: STAGE_COUNT,
        failed: false,
        completedAt,
        ...pickPersistedProvisioningMeta(instance?.provisioning),
      },
      ...(publicMode !== "NONE" ? { publicIp: mockPublicIp() } : {}),
    });

    if (!hasProvisionComplete) {
      recordActivity(instanceId, {
        category: "lifecycle",
        title: "Provisioning completed",
        description: "Instance is ready for workloads.",
        status: "success",
        timestamp: completedAt,
      });
    }
  }, [clearTimer, instanceId, persist, recordActivity, updateInstanceStatus]);

  const fail = useCallback(
    (stageIndex: number, failureMessage?: string) => {
      clearTimer();
      sequenceRef.current = null;
      const message = failureMessage ?? "Provisioning could not complete at this stage.";
      persist(stageIndex, true, message);
      const existing = getInstanceRef.current(instanceId)?.provisioning;
      updateInstanceStatus(instanceId, "failed", {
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

  const assignPrivateIpRef = useRef(assignPrivateIpIfNeeded);
  assignPrivateIpRef.current = assignPrivateIpIfNeeded;

  const runSequence = useCallback(
    (fromIndex: number) => {
      clearTimer();

      const advance = (index: number) => {
        const instance = getInstanceRef.current(instanceId);
        if (!instance || instance.status === "running" || instance.status === "failed") {
          sequenceRef.current = null;
          return;
        }

        if (demoFailureRef.current && index === FAIL_DEMO_STAGE) {
          failRef.current(
            index,
            "Demo failure while reserving GPU capacity. Retry when you are ready.",
          );
          return;
        }

        if (index >= STAGE_COUNT) {
          timerRef.current = setTimeout(() => {
            completeRef.current();
          }, FINAL_PAUSE_MS);
          return;
        }

        if (index === CONFIGURING_STAGE_INDEX) {
          assignPrivateIpRef.current();
        }

        persistRef.current(index, false);

        timerRef.current = setTimeout(() => {
          advance(index + 1);
        }, stageMsRef.current);
      };

      advance(fromIndex);
    },
    [clearTimer, instanceId],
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
    updateInstanceStatus(instanceId, "provisioning", {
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

    if (instance.status === "running" || instance.status === "failed") {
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

    if (instance.status === "provisioning") {
      sequenceRef.current = instanceId;
      runSequence(startIndex);
    }

    return () => {
      clearTimer();
      if (sequenceRef.current === instanceId) {
        sequenceRef.current = null;
      }
    };
    // Intentionally only instanceId — store updates must not restart timers.
  }, [clearTimer, instanceId, runSequence, storageKey]);

  return { retry };
}