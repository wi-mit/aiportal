"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { formValuesToJobConfig } from "../lib/schema";
import type { MlJobFormValues } from "../lib/schema";
import { dedupeMlJobsById, isRemovedImageMlJob, normalizeMlJobsList } from "../lib/merge-ml-jobs";
import { SEED_ML_JOBS } from "../mock/seed";
import {
  resolveProvisioningStageMs,
  type ProvisioningDemoPace,
} from "@/lib/provisioning-demo-timing";
import { ML_JOB_PROVISIONING_STAGES } from "../mock/types";
import type { MlJobActivityEvent, MlJobRecord, MlJobStatus } from "../mock/types";
import {
  ML_JOBS_STORAGE_EVENT,
  readMlJobsFromStorage,
  writeMlJobsToStorage,
} from "../lib/storage";

export interface CreateMlJobInput {
  name: string;
  compartmentId: string;
  values: MlJobFormValues;
}

export interface CreateMlJobOptions {
  provisioningPace?: ProvisioningDemoPace;
}

function generateJobId() {
  return `mljob-${Date.now().toString(36)}`;
}

function eventId() {
  return `evt-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

interface MlJobsContextValue {
  jobs: MlJobRecord[];
  hydrated: boolean;
  refreshFromStorage: () => void;
  getJob: (id: string) => MlJobRecord | undefined;
  createJob: (input: CreateMlJobInput, options?: CreateMlJobOptions) => MlJobRecord;
  updateJob: (id: string, patch: Partial<MlJobRecord>) => void;
  deleteJob: (id: string) => void;
  stopJob: (id: string) => void;
  cancelJob: (id: string) => void;
  appendActivity: (id: string, event: Omit<MlJobActivityEvent, "id" | "timestamp">) => void;
}

const MlJobsContext = createContext<MlJobsContextValue | null>(null);

const STOPPABLE: MlJobStatus[] = ["queued", "preparing", "running"];
const CANCELLABLE: MlJobStatus[] = ["queued", "preparing", "running", "stopping"];

export function MlJobsProvider({ children }: { children: ReactNode }) {
  const [jobs, setJobs] = useState<MlJobRecord[]>(SEED_ML_JOBS);
  const [hydrated, setHydrated] = useState(false);

  const persist = useCallback((next: MlJobRecord[]) => {
    const clean = dedupeMlJobsById(next).filter((job) => !isRemovedImageMlJob(job));
    writeMlJobsToStorage(clean);
    setJobs(clean);
  }, []);

  const refreshFromStorage = useCallback(() => {
    const stored = readMlJobsFromStorage<unknown>(null);
    const normalized = normalizeMlJobsList(stored);
    if (Array.isArray(stored) && stored.length !== normalized.length) {
      writeMlJobsToStorage(normalized);
    }
    setJobs(normalized);
  }, []);

  useEffect(() => {
    refreshFromStorage();
    setHydrated(true);
    const onStorage = () => refreshFromStorage();
    window.addEventListener(ML_JOBS_STORAGE_EVENT, onStorage);
    return () => window.removeEventListener(ML_JOBS_STORAGE_EVENT, onStorage);
  }, [refreshFromStorage]);

  const getJob = useCallback((id: string) => jobs.find((j) => j.id === id), [jobs]);

  const appendActivity = useCallback(
    (id: string, partial: Omit<MlJobActivityEvent, "id" | "timestamp">) => {
      setJobs((prev) => {
        const next = prev.map((job) =>
          job.id === id
            ? {
                ...job,
                activity: [
                  {
                    id: eventId(),
                    timestamp: new Date().toISOString(),
                    ...partial,
                  },
                  ...job.activity,
                ],
              }
            : job,
        );
        const clean = dedupeMlJobsById(next);
        writeMlJobsToStorage(clean);
        return clean;
      });
    },
    [],
  );

  const createJob = useCallback(
    (input: CreateMlJobInput, options?: CreateMlJobOptions) => {
      const config = formValuesToJobConfig(input.values);
      const now = new Date().toISOString();
      const pace = options?.provisioningPace ?? "standard";
      const stageMs = resolveProvisioningStageMs(
        pace,
        ML_JOB_PROVISIONING_STAGES.length,
      );
      const record: MlJobRecord = {
        id: generateJobId(),
        name: input.name.trim(),
        displayName: config.displayName,
        compartmentId: input.compartmentId,
        status: "preparing",
        jobType: config.jobType,
        createdAt: now,
        config,
        progressStageIndex: 0,
        provisioning: { stageIndex: 0, failed: false, stageMs, demoPace: pace },
        activity: [
          {
            id: eventId(),
            timestamp: now,
            type: "created",
            summary: "Job created",
            detail: "Configuration validated; preparing training infrastructure.",
          },
        ],
      };
      setJobs((prev) => {
        const next = dedupeMlJobsById([record, ...prev]);
        writeMlJobsToStorage(next);
        return next;
      });
      return record;
    },
    [],
  );

  const updateJob = useCallback(
    (id: string, patch: Partial<MlJobRecord>) => {
      setJobs((prev) => {
        const next = dedupeMlJobsById(
          prev.map((job) => (job.id === id ? { ...job, ...patch } : job)),
        );
        writeMlJobsToStorage(next);
        return next;
      });
    },
    [],
  );

  const deleteJob = useCallback((id: string) => {
    setJobs((prev) => {
      const next = dedupeMlJobsById(prev.filter((job) => job.id !== id));
      writeMlJobsToStorage(next);
      return next;
    });
  }, []);

  const stopJob = useCallback(
    (id: string) => {
      const job = jobs.find((j) => j.id === id);
      if (!job || !STOPPABLE.includes(job.status)) {
        return;
      }
      updateJob(id, {
        status: "stopping",
      });
      window.setTimeout(() => {
        updateJob(id, {
          status: "stopped",
          completedAt: new Date().toISOString(),
        });
        appendActivity(id, { type: "stopped", summary: "Job stopped" });
      }, 800);
    },
    [appendActivity, jobs, updateJob],
  );

  const cancelJob = useCallback(
    (id: string) => {
      const job = jobs.find((j) => j.id === id);
      if (!job || !CANCELLABLE.includes(job.status)) {
        return;
      }
      updateJob(id, {
        status: "cancelled",
        completedAt: new Date().toISOString(),
      });
      appendActivity(id, { type: "cancelled", summary: "Job cancelled" });
    },
    [appendActivity, jobs, updateJob],
  );

  const value = useMemo(
    () => ({
      jobs,
      hydrated,
      refreshFromStorage,
      getJob,
      createJob,
      updateJob,
      deleteJob,
      stopJob,
      cancelJob,
      appendActivity,
    }),
    [
      appendActivity,
      cancelJob,
      createJob,
      deleteJob,
      getJob,
      hydrated,
      jobs,
      refreshFromStorage,
      stopJob,
      updateJob,
    ],
  );

  return <MlJobsContext.Provider value={value}>{children}</MlJobsContext.Provider>;
}

export function useMlJobsStore() {
  const ctx = useContext(MlJobsContext);
  if (!ctx) {
    throw new Error("useMlJobsStore must be used within MlJobsProvider");
  }
  return ctx;
}