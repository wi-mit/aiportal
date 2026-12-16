"use client";

import type { ProvisioningSummaryRow } from "@/components/common/provisioning/provisioning-success-dialog";
import { PROVISIONING_FINAL_PAUSE_MS } from "@/lib/provisioning-demo-timing";
import {
  SERVICE_RESTART_STAGE_IDS,
  SERVICE_RESTART_STAGE_MS,
} from "@/lib/service-restart-stages";
import { useCallback, useRef, useState } from "react";

const STAGE_COUNT = SERVICE_RESTART_STAGE_IDS.length;

function sleep(ms: number) {
  return new Promise<void>((resolve) => {
    window.setTimeout(resolve, ms);
  });
}

export type ServiceRestartKind =
  | "notebook"
  | "gpuInstance"
  | "computeInstance"
  | "deployment"
  | "elasticInstance";

export interface ServiceRestartRequest {
  kind: ServiceRestartKind;
  resourceName: string;
  resourceMeta?: string;
  rows: ProvisioningSummaryRow[];
  run: () => void | Promise<void>;
}

export function useServiceRestartFlow() {
  const [progressOpen, setProgressOpen] = useState(false);
  const [successOpen, setSuccessOpen] = useState(false);
  const [stageIndex, setStageIndex] = useState(0);
  const [running, setRunning] = useState(false);
  const [meta, setMeta] = useState<ServiceRestartRequest | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const busyRef = useRef(false);
  const pendingRequestRef = useRef<ServiceRestartRequest | null>(null);

  const requestRestart = useCallback(async (request: ServiceRestartRequest) => {
    if (busyRef.current) {
      return;
    }
    busyRef.current = true;
    setBusy(true);
    setMeta(request);
    setStageIndex(0);
    setRunning(true);
    setProgressOpen(true);

    const animateProgress = async () => {
      for (let completed = 0; completed < STAGE_COUNT; completed += 1) {
        await sleep(SERVICE_RESTART_STAGE_MS);
        setStageIndex(completed + 1);
      }
      await sleep(PROVISIONING_FINAL_PAUSE_MS);
      setRunning(false);
    };

    try {
      await Promise.all([animateProgress(), Promise.resolve(request.run())]);
    } finally {
      setProgressOpen(false);
      setSuccessOpen(true);
      busyRef.current = false;
      setBusy(false);
    }
  }, []);

  const closeSuccess = useCallback((open: boolean) => {
    setSuccessOpen(open);
    if (!open) {
      setMeta(null);
      setStageIndex(0);
    }
  }, []);

  const promptRestart = useCallback((request: ServiceRestartRequest) => {
    if (busyRef.current) {
      return;
    }
    pendingRequestRef.current = request;
    setMeta(request);
    setConfirmOpen(true);
  }, []);

  const cancelRestartConfirm = useCallback((open: boolean) => {
    if (open) {
      return;
    }
    setConfirmOpen(false);
    pendingRequestRef.current = null;
    if (!progressOpen && !successOpen) {
      setMeta(null);
    }
  }, [progressOpen, successOpen]);

  const confirmRestart = useCallback(() => {
    const request = pendingRequestRef.current;
    if (!request || busyRef.current) {
      return;
    }
    setConfirmOpen(false);
    pendingRequestRef.current = null;
    void requestRestart(request);
  }, [requestRestart]);

  return {
    requestRestart,
    promptRestart,
    confirmRestart,
    cancelRestartConfirm,
    confirmOpen,
    progressOpen,
    successOpen,
    closeSuccess,
    stageIndex,
    running,
    meta,
    busy,
    stageCount: STAGE_COUNT,
  };
}