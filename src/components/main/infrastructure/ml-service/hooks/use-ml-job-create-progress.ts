"use client";

import { PROVISIONING_FINAL_PAUSE_MS } from "@/lib/provisioning-demo-timing";
import { useEffect, useState } from "react";
import {
  ML_JOB_CREATE_STAGE_IDS,
  ML_JOB_CREATE_STAGE_MS,
} from "../lib/create-job-stages";

const STAGE_COUNT = ML_JOB_CREATE_STAGE_IDS.length;

function sleep(ms: number) {
  return new Promise<void>((resolve) => {
    window.setTimeout(resolve, ms);
  });
}

export function useMlJobCreateProgress(
  active: boolean,
  onFinished: () => void,
) {
  const [stageIndex, setStageIndex] = useState(0);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!active) {
      setStageIndex(0);
      setRunning(false);
      return;
    }

    let cancelled = false;
    setStageIndex(0);
    setRunning(true);

    void (async () => {
      for (let completed = 0; completed < STAGE_COUNT; completed += 1) {
        if (cancelled) {
          return;
        }
        await sleep(ML_JOB_CREATE_STAGE_MS);
        if (cancelled) {
          return;
        }
        setStageIndex(completed + 1);
      }
      await sleep(PROVISIONING_FINAL_PAUSE_MS);
      if (cancelled) {
        return;
      }
      setRunning(false);
      onFinished();
    })();

    return () => {
      cancelled = true;
    };
  }, [active, onFinished]);

  return { stageIndex, running, stageCount: STAGE_COUNT };
}