"use client";

import { useCallback, useEffect, useRef } from "react";
import {
  PROVISIONING_FINAL_PAUSE_MS,
  pickPersistedProvisioningMeta,
  resolveProvisioningStageMs,
} from "@/lib/provisioning-demo-timing";
import { VCN_PROVISIONING_STAGES } from "../mock/types";
import { NETWORK_STORAGE_KEYS, readJsonStorage, writeJsonStorage } from "../lib/persistence";
import { useNetworkStore } from "./use-network-store";

const FINAL_PAUSE_MS = PROVISIONING_FINAL_PAUSE_MS;
const STAGE_COUNT = VCN_PROVISIONING_STAGES.length;

export function useVcnProvisioningSimulation({
  vcnId,
  stageMs: stageMsOverride,
}: {
  vcnId: string;
  stageMs?: number;
}) {
  const { hydrated, setVcnProvisioningState, updateVcnRecord, getVcn } = useNetworkStore();

  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const sequenceRef = useRef<string | null>(null);
  const getVcnRef = useRef(getVcn);
  getVcnRef.current = getVcn;

  const stageMsRef = useRef(
    stageMsOverride ?? resolveProvisioningStageMs("standard", STAGE_COUNT),
  );
  stageMsRef.current =
    stageMsOverride ?? getVcnRef.current(vcnId)?.provisioning?.stageMs ?? stageMsRef.current;

  const storageKey = `${NETWORK_STORAGE_KEYS.provisioningPrefix}${vcnId}`;

  const persist = useCallback(
    (stageIndex: number, failed: boolean, failureMessage?: string) => {
      const existing = getVcnRef.current(vcnId)?.provisioning;
      const state = {
        stageIndex,
        failed,
        ...(failureMessage ? { failureMessage } : {}),
        ...pickPersistedProvisioningMeta(existing),
        startedAt: existing?.startedAt ?? new Date().toISOString(),
      };
      setVcnProvisioningState(vcnId, state);
      writeJsonStorage(storageKey, state);
    },
    [setVcnProvisioningState, storageKey, vcnId],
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
    const row = getVcnRef.current(vcnId);
    if (!row || row.lifecycleStatus === "AVAILABLE") {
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
    setVcnProvisioningState(vcnId, prov);
    writeJsonStorage(storageKey, prov);
    updateVcnRecord(vcnId, {
      lifecycleStatus: "AVAILABLE",
      provisioning: prov,
    });
  };

  const runSequence = useCallback(
    (fromIndex: number) => {
      clearTimer();

      const advance = (index: number) => {
        const row = getVcnRef.current(vcnId);
        if (!row || row.lifecycleStatus === "AVAILABLE" || row.lifecycleStatus === "FAILED") {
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
    [clearTimer, vcnId],
  );

  const runSequenceRef = useRef(runSequence);
  runSequenceRef.current = runSequence;

  const retry = useCallback(() => {
    clearTimer();
    sequenceRef.current = null;
    const existing = getVcnRef.current(vcnId)?.provisioning;
    const reset = {
      stageIndex: 0,
      failed: false,
      ...pickPersistedProvisioningMeta(existing),
      startedAt: existing?.startedAt ?? new Date().toISOString(),
    };
    writeJsonStorage(storageKey, reset);
    updateVcnRecord(vcnId, {
      lifecycleStatus: "PROVISIONING",
      provisioning: reset,
    });
    sequenceRef.current = vcnId;
    runSequence(0);
  }, [clearTimer, runSequence, storageKey, updateVcnRecord, vcnId]);

  useEffect(() => {
    if (!hydrated) {
      return;
    }

    const row = getVcnRef.current(vcnId);
    if (!row?.provisioning) {
      return;
    }

    if (row.lifecycleStatus === "AVAILABLE" || row.lifecycleStatus === "FAILED") {
      return;
    }

    if (sequenceRef.current === vcnId && timerRef.current !== null) {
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
      sequenceRef.current = vcnId;
      completeRef.current();
      return;
    }

    startIndex = Math.min(startIndex, STAGE_COUNT - 1);

    if (row.lifecycleStatus === "PROVISIONING") {
      sequenceRef.current = vcnId;
      runSequenceRef.current(startIndex);
    }

    return () => {
      clearTimer();
      if (sequenceRef.current === vcnId) {
        sequenceRef.current = null;
      }
    };
  }, [clearTimer, hydrated, storageKey, vcnId]);

  return { retry };
}