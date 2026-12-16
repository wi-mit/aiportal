"use client";

import {
  PROVISIONING_FINAL_PAUSE_MS,
  resolveProvisioningStageMs,
  type ProvisioningDemoPace,
} from "@/lib/provisioning-demo-timing";
import { useCallback, useEffect, useRef, useState } from "react";
import { useManagedAiStore } from "../../hooks/use-managed-ai-store";
import type { ScanResultSummary } from "../scan-result-card";
import { MANAGED_AI_SCAN_STAGE_IDS } from "../scan-stage-ids";
import type { ManagedAiScanPendingRequest } from "../scan-pending-storage";

const STAGE_COUNT = MANAGED_AI_SCAN_STAGE_IDS.length;
const FINAL_PAUSE_MS = PROVISIONING_FINAL_PAUSE_MS;

export type ManagedAiScanProvisioningState = {
  status: "provisioning" | "completed" | "failed";
  provisioning: {
    stageIndex: number;
    failed: boolean;
    stageMs: number;
    demoPace: ProvisioningDemoPace;
  };
  result: ScanResultSummary | null;
};

interface Options {
  sessionKey: string;
  pending: ManagedAiScanPendingRequest;
}

export function useManagedAiScanProvisioning({ sessionKey, pending }: Options) {
  const { scanRepository } = useManagedAiStore();
  const stageMs = resolveProvisioningStageMs(pending.demoPace, STAGE_COUNT);
  const [state, setState] = useState<ManagedAiScanProvisioningState>(() => ({
    status: "provisioning",
    provisioning: {
      stageIndex: 0,
      failed: false,
      stageMs,
      demoPace: pending.demoPace,
    },
    result: null,
  }));

  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const sequenceRef = useRef<string | null>(null);
  const scanDoneRef = useRef<ScanResultSummary | null>(null);
  const scanErrorRef = useRef(false);
  const startedRef = useRef(false);

  const clearTimer = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const finishSuccess = useCallback(() => {
    const result = scanDoneRef.current;
    if (!result || scanErrorRef.current) {
      return;
    }
    clearTimer();
    sequenceRef.current = null;
    setState({
      status: "completed",
      provisioning: {
        stageIndex: STAGE_COUNT,
        failed: false,
        stageMs,
        demoPace: pending.demoPace,
      },
      result,
    });
  }, [clearTimer, pending.demoPace, stageMs]);

  const failScan = useCallback(() => {
    clearTimer();
    sequenceRef.current = null;
    setState((prev) => ({
      ...prev,
      status: "failed",
      provisioning: { ...prev.provisioning, failed: true },
    }));
  }, [clearTimer]);

  const runSequence = useCallback(() => {
    const seq = `${sessionKey}-${Date.now()}`;
    sequenceRef.current = seq;
    let stageIndex = 0;

    const tick = () => {
      if (sequenceRef.current !== seq) {
        return;
      }
      if (stageIndex < STAGE_COUNT - 1) {
        stageIndex += 1;
        setState((prev) => ({
          ...prev,
          provisioning: { ...prev.provisioning, stageIndex },
        }));
        timerRef.current = setTimeout(tick, stageMs);
        return;
      }

      stageIndex = STAGE_COUNT;
      setState((prev) => ({
        ...prev,
        provisioning: { ...prev.provisioning, stageIndex: STAGE_COUNT },
      }));

      timerRef.current = setTimeout(() => {
        if (sequenceRef.current !== seq) {
          return;
        }
        if (scanErrorRef.current) {
          failScan();
          return;
        }
        if (scanDoneRef.current) {
          finishSuccess();
          return;
        }
        const waitForScan = () => {
          if (sequenceRef.current !== seq) {
            return;
          }
          if (scanErrorRef.current) {
            failScan();
            return;
          }
          if (scanDoneRef.current) {
            finishSuccess();
            return;
          }
          timerRef.current = setTimeout(waitForScan, 80);
        };
        waitForScan();
      }, FINAL_PAUSE_MS);
    };

    timerRef.current = setTimeout(tick, stageMs);
  }, [failScan, finishSuccess, sessionKey, stageMs]);

  useEffect(() => {
    if (startedRef.current) {
      return;
    }
    startedRef.current = true;

    void (async () => {
      try {
        const scanned = await scanRepository({
          repositoryUrl: pending.repositoryUrl,
          branch: pending.branch,
          path: pending.path,
          token: pending.token,
          compartmentId: pending.compartmentId,
        });
        scanDoneRef.current = {
          repositoryName: scanned.repository.name,
          commit: scanned.repository.commit,
          branch: scanned.repository.branch,
          workloadCount: scanned.count,
          dataSourceCount: scanned.dataSourceCount,
          workloads: scanned.workloads,
        };
      } catch {
        scanErrorRef.current = true;
        failScan();
      }
    })();

    runSequence();

    return () => {
      sequenceRef.current = null;
      clearTimer();
    };
  }, [
    clearTimer,
    failScan,
    pending.branch,
    pending.compartmentId,
    pending.path,
    pending.repositoryUrl,
    pending.token,
    runSequence,
    scanRepository,
  ]);

  const retry = useCallback(() => {
    clearTimer();
    sequenceRef.current = null;
    scanDoneRef.current = null;
    scanErrorRef.current = false;
    startedRef.current = false;
    setState({
      status: "provisioning",
      provisioning: {
        stageIndex: 0,
        failed: false,
        stageMs,
        demoPace: pending.demoPace,
      },
      result: null,
    });
    startedRef.current = true;

    void (async () => {
      try {
        const scanned = await scanRepository({
          repositoryUrl: pending.repositoryUrl,
          branch: pending.branch,
          path: pending.path,
          token: pending.token,
          compartmentId: pending.compartmentId,
        });
        scanDoneRef.current = {
          repositoryName: scanned.repository.name,
          commit: scanned.repository.commit,
          branch: scanned.repository.branch,
          workloadCount: scanned.count,
          dataSourceCount: scanned.dataSourceCount,
          workloads: scanned.workloads,
        };
      } catch {
        scanErrorRef.current = true;
        failScan();
      }
    })();

    runSequence();
  }, [
    clearTimer,
    failScan,
    pending,
    runSequence,
    scanRepository,
    stageMs,
  ]);

  return { state, retry };
}