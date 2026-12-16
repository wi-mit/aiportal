"use client";

import {
  PROVISIONING_FINAL_PAUSE_MS,
  pickPersistedProvisioningMeta,
  resolveProvisioningStageMs,
  type ProvisioningDemoPace,
} from "@/lib/provisioning-demo-timing";
import { useCallback, useEffect, useRef } from "react";
import { ML_JOB_PROVISIONING_STAGES } from "../mock/types";
import { useMlJobsStore } from "./use-ml-jobs-store";

const STAGE_COUNT = ML_JOB_PROVISIONING_STAGES.length;
const FINAL_PAUSE_MS = PROVISIONING_FINAL_PAUSE_MS;

interface Options {
  jobId: string;
  stageMs?: number;
}

export function useMlJobProvisioningSimulation({ jobId, stageMs: stageMsOverride }: Options) {
  const { getJob, updateJob, appendActivity } = useMlJobsStore();
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const sequenceRef = useRef<string | null>(null);
  const getJobRef = useRef(getJob);
  getJobRef.current = getJob;

  const stageMsRef = useRef(
    stageMsOverride ?? resolveProvisioningStageMs("standard", STAGE_COUNT),
  );
  stageMsRef.current =
    stageMsOverride ??
    getJobRef.current(jobId)?.provisioning?.stageMs ??
    stageMsRef.current;

  const clearTimer = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const persist = useCallback(
    (stageIndex: number, failed: boolean) => {
      const existing = getJobRef.current(jobId)?.provisioning;
      updateJob(jobId, {
        provisioning: {
          stageIndex,
          failed,
          ...pickPersistedProvisioningMeta(existing),
        },
      });
    },
    [jobId, updateJob],
  );

  const complete = useCallback(() => {
    const job = getJobRef.current(jobId);
    if (!job || job.status === "completed" || job.status === "failed") {
      clearTimer();
      sequenceRef.current = null;
      return;
    }

    clearTimer();
    sequenceRef.current = null;
    const completedAt = new Date().toISOString();
    persist(STAGE_COUNT, false);
    updateJob(jobId, {
      status: "completed",
      completedAt,
      provisioning: {
        stageIndex: STAGE_COUNT,
        failed: false,
        completedAt,
        ...pickPersistedProvisioningMeta(job.provisioning),
      },
    });
    appendActivity(jobId, {
      type: "completed",
      summary: "Job completed",
      detail: "Training finished and outputs are available.",
    });
  }, [appendActivity, clearTimer, jobId, persist, updateJob]);

  const runSequence = useCallback(() => {
    const job = getJobRef.current(jobId);
    if (!job || job.status !== "preparing" || job.provisioning?.failed) {
      return;
    }

    const seq = `${jobId}-${Date.now()}`;
    sequenceRef.current = seq;
    let stageIndex = job.provisioning?.stageIndex ?? 0;

    const tick = () => {
      if (sequenceRef.current !== seq) {
        return;
      }
      const current = getJobRef.current(jobId);
      if (!current || current.status !== "preparing") {
        clearTimer();
        return;
      }

      if (stageIndex >= STAGE_COUNT) {
        timerRef.current = setTimeout(() => {
          if (sequenceRef.current === seq) {
            complete();
          }
        }, FINAL_PAUSE_MS);
        return;
      }

      timerRef.current = setTimeout(() => {
        if (sequenceRef.current !== seq) {
          return;
        }
        stageIndex += 1;
        persist(stageIndex, false);
        tick();
      }, stageMsRef.current);
    };

    tick();
  }, [clearTimer, complete, jobId, persist]);

  useEffect(() => {
    const job = getJobRef.current(jobId);
    if (!job || job.status !== "preparing" || job.provisioning?.failed) {
      clearTimer();
      return;
    }
    if (job.provisioning && job.provisioning.stageIndex >= STAGE_COUNT) {
      complete();
      return;
    }
    if (sequenceRef.current) {
      return;
    }
    runSequence();
    return () => {
      sequenceRef.current = null;
      clearTimer();
    };
  }, [clearTimer, complete, jobId, runSequence]);

  const retry = useCallback(() => {
    const rawPace = getJobRef.current(jobId)?.provisioning?.demoPace ?? "standard";
    const pace: ProvisioningDemoPace =
      rawPace === "vip" ? "fast" : rawPace === "fast" ? "fast" : "standard";
    const stageMs = resolveProvisioningStageMs(pace, STAGE_COUNT);
    updateJob(jobId, {
      status: "preparing",
      provisioning: {
        stageIndex: 0,
        failed: false,
        stageMs,
        demoPace: pace,
      },
    });
    sequenceRef.current = null;
    runSequence();
  }, [jobId, runSequence, updateJob]);

  return { retry };
}