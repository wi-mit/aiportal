"use client";

import {
  type ProvisioningDemoPace,
  resolveProvisioningStageMs,
} from "@/lib/provisioning-demo-timing";
import { useEffect, useRef, useState } from "react";

function computeIntrastagePercent(
  stageIndex: number,
  stageCount: number,
  elapsedMs: number,
  stageMs: number,
  running: boolean,
  failed: boolean,
): number {
  if (running) {
    return 100;
  }
  if (failed) {
    return Math.min(100, ((Math.max(0, stageIndex) + 0.35) / stageCount) * 100);
  }
  if (stageIndex >= stageCount) {
    return 100;
  }

  const stageStart = (stageIndex / stageCount) * 100;
  const stageEnd = ((stageIndex + 1) / stageCount) * 100;
  const t = Math.min(1, Math.max(0, elapsedMs / stageMs));
  const eased = 1 - (1 - t) ** 1.15;
  return stageStart + (stageEnd - stageStart) * eased;
}

/** Smooth percent within the current provisioning stage (mock timeline). */
export function useProvisioningIntrastageProgress(
  stageIndex: number,
  stageCount: number,
  options: {
    running: boolean;
    failed: boolean;
    stageMs?: number;
    defaultPace?: ProvisioningDemoPace;
  },
): number {
  const stageMs =
    options.stageMs ??
    resolveProvisioningStageMs(options.defaultPace ?? "standard", stageCount);
  const stageEnteredAtRef = useRef(Date.now());
  const stageIndexRef = useRef(stageIndex);

  if (stageIndexRef.current !== stageIndex) {
    stageIndexRef.current = stageIndex;
    stageEnteredAtRef.current = Date.now();
  }

  const [percent, setPercent] = useState(() =>
    computeIntrastagePercent(stageIndex, stageCount, 0, stageMs, options.running, options.failed),
  );

  useEffect(() => {
    if (options.running) {
      setPercent(100);
      return;
    }
    if (options.failed) {
      setPercent(
        computeIntrastagePercent(stageIndex, stageCount, 0, stageMs, false, true),
      );
      return;
    }

    let raf = 0;
    const tick = () => {
      const elapsed = Date.now() - stageEnteredAtRef.current;
      setPercent(
        computeIntrastagePercent(stageIndex, stageCount, elapsed, stageMs, false, false),
      );
      if (stageIndex < stageCount) {
        raf = requestAnimationFrame(tick);
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [options.failed, options.running, stageCount, stageIndex, stageMs]);

  return Math.min(100, Math.max(0, percent));
}