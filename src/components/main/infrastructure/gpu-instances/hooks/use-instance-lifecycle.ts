"use client";

import { useCallback, useRef } from "react";
import { useGpuInstancesStore } from "./use-gpu-instances-store";
import type { InstanceLifecycleStatus } from "../mock/types";

const TRANSITION_MS = 1400;

export function useInstanceLifecycle(instanceId: string) {
  const { getInstance, updateInstanceStatus, updateInstance, recordActivity } =
    useGpuInstancesStore();
  const busyRef = useRef(false);

  const guarded = useCallback(
    async (run: () => Promise<void>) => {
      if (busyRef.current) {
        return;
      }
      const instance = getInstance(instanceId);
      if (!instance || instance.lifecycleBusy || instance.status === "deleting") {
        return;
      }
      busyRef.current = true;
      updateInstance(instanceId, (r) => ({ ...r, lifecycleBusy: true }));
      try {
        await run();
      } finally {
        busyRef.current = false;
        updateInstance(instanceId, (r) => ({ ...r, lifecycleBusy: false }));
      }
    },
    [getInstance, instanceId, updateInstance],
  );

  const wait = (ms: number) =>
    new Promise<void>((resolve) => {
      setTimeout(resolve, ms);
    });

  const transition = useCallback(
    async (stages: InstanceLifecycleStatus[], finalPatch?: Parameters<typeof updateInstanceStatus>[2]) => {
      for (const status of stages) {
        updateInstanceStatus(instanceId, status, finalPatch);
        await wait(TRANSITION_MS);
      }
    },
    [instanceId, updateInstanceStatus],
  );

  const stop = useCallback(() => {
    return guarded(async () => {
      recordActivity(instanceId, {
        category: "lifecycle",
        title: "Stop requested",
        description: "Stopping instance.",
        status: "in_progress",
      });
      await transition(["stopping", "stopped"]);
      recordActivity(instanceId, {
        category: "lifecycle",
        title: "Instance stopped",
        status: "success",
      });
    });
  }, [guarded, instanceId, recordActivity, transition]);

  const start = useCallback(() => {
    return guarded(async () => {
      recordActivity(instanceId, {
        category: "lifecycle",
        title: "Start requested",
        status: "in_progress",
      });
      await transition(["starting", "running"]);
      recordActivity(instanceId, {
        category: "lifecycle",
        title: "Instance running",
        status: "success",
      });
    });
  }, [guarded, instanceId, recordActivity, transition]);

  const restart = useCallback(() => {
    return guarded(async () => {
      recordActivity(instanceId, {
        category: "lifecycle",
        title: "Restart requested",
        status: "in_progress",
      });
      await transition(["restarting", "running"]);
      recordActivity(instanceId, {
        category: "lifecycle",
        title: "Instance restarted",
        status: "success",
      });
    });
  }, [guarded, instanceId, recordActivity, transition]);

  return { stop, start, restart };
}