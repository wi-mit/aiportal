"use client";

import { useEffect, useRef } from "react";
import { scrollProvisioningStageRowIntoView } from "./provisioning-timeline-scroll";

interface UseProvisioningActiveStageScrollOptions {
  stageIndex: number;
  stageCount: number;
  failed: boolean;
  failedAtStage?: number;
  /** Terminal success — all stages shown complete; skip scroll jumps */
  running: boolean;
  followActiveStage: boolean;
}

export function useProvisioningActiveStageScroll({
  stageIndex,
  stageCount,
  failed,
  failedAtStage,
  running,
  followActiveStage,
}: UseProvisioningActiveStageScrollOptions) {
  const lastScrolledRef = useRef<number | null>(null);
  const lastStageIndexRef = useRef(stageIndex);
  const lastFailureKeyRef = useRef<string | null>(null);

  useEffect(() => {
    if (!followActiveStage || stageCount < 1 || running) {
      return;
    }

    if (stageIndex < lastStageIndexRef.current) {
      lastScrolledRef.current = null;
    }
    lastStageIndexRef.current = stageIndex;

    const failureKey = `${failed}:${failedAtStage ?? ""}`;
    if (failureKey !== lastFailureKeyRef.current) {
      lastScrolledRef.current = null;
      lastFailureKeyRef.current = failureKey;
    }

    const targetIndex =
      failed && failedAtStage != null
        ? Math.min(Math.max(0, failedAtStage), stageCount - 1)
        : Math.min(Math.max(0, stageIndex), stageCount - 1);

    if (lastScrolledRef.current === targetIndex) {
      return;
    }
    lastScrolledRef.current = targetIndex;

    const frame = requestAnimationFrame(() => {
      scrollProvisioningStageRowIntoView(targetIndex);
    });

    return () => cancelAnimationFrame(frame);
  }, [
    failed,
    failedAtStage,
    followActiveStage,
    running,
    stageCount,
    stageIndex,
  ]);
}