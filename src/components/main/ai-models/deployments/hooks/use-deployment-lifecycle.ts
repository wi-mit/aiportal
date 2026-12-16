"use client";

import { useCallback, useRef, useState } from "react";
import { useAiDeploymentsStore } from "./use-ai-deployments-store";
import type { DeploymentStatus } from "../mock/types";

function sleep(ms: number) {
  return new Promise<void>((resolve) => {
    window.setTimeout(resolve, ms);
  });
}

function isTransitional(status: DeploymentStatus) {
  return (
    status === "provisioning" ||
    status === "starting" ||
    status === "stopping" ||
    status === "restarting" ||
    status === "deleting"
  );
}

export function useDeploymentLifecycle(deploymentId: string) {
  const {
    getDeployment,
    updateDeployment,
    updateDeploymentStatus,
    appendDeploymentLifecycleEvent,
    deleteDeployment,
  } = useAiDeploymentsStore();
  const busyRef = useRef(false);
  const [lifecycleBusy, setLifecycleBusy] = useState(false);

  const deployment = getDeployment(deploymentId);
  const busy =
    lifecycleBusy ||
    busyRef.current ||
    (deployment ? isTransitional(deployment.status) : false);

  const touch = useCallback(
    (status: DeploymentStatus) => {
      updateDeployment(deploymentId, {
        status,
        updatedAt: new Date().toISOString(),
      });
    },
    [deploymentId, updateDeployment],
  );

  const start = useCallback(async () => {
    if (busyRef.current) {
      return;
    }
    busyRef.current = true;
    setLifecycleBusy(true);
    try {
      touch("starting");
      appendDeploymentLifecycleEvent(deploymentId, {
        category: "lifecycle",
        title: "Start requested",
        description: "Provisioning is bringing the deployment online.",
        status: "info",
        createdAt: new Date().toISOString(),
      });
      await sleep(1400);
      updateDeploymentStatus(deploymentId, "running");
      appendDeploymentLifecycleEvent(deploymentId, {
        category: "lifecycle",
        title: "Deployment running",
        description: "Deployment marked running.",
        status: "success",
        createdAt: new Date().toISOString(),
      });
    } finally {
      busyRef.current = false;
      setLifecycleBusy(false);
    }
  }, [
    appendDeploymentLifecycleEvent,
    deploymentId,
    touch,
    updateDeploymentStatus,
  ]);

  const stop = useCallback(async () => {
    if (busyRef.current) {
      return;
    }
    busyRef.current = true;
    setLifecycleBusy(true);
    try {
      touch("stopping");
      appendDeploymentLifecycleEvent(deploymentId, {
        category: "lifecycle",
        title: "Stop requested",
        description: "Stopping the inference endpoint.",
        status: "warning",
        createdAt: new Date().toISOString(),
      });
      await sleep(1200);
      updateDeploymentStatus(deploymentId, "stopped");
      appendDeploymentLifecycleEvent(deploymentId, {
        category: "lifecycle",
        title: "Deployment stopped",
        description: "Deployment marked stopped.",
        status: "info",
        createdAt: new Date().toISOString(),
      });
    } finally {
      busyRef.current = false;
      setLifecycleBusy(false);
    }
  }, [
    appendDeploymentLifecycleEvent,
    deploymentId,
    touch,
    updateDeploymentStatus,
  ]);

  const remove = useCallback(async () => {
    if (busyRef.current) {
      return;
    }
    busyRef.current = true;
    setLifecycleBusy(true);
    try {
      touch("deleting");
      appendDeploymentLifecycleEvent(deploymentId, {
        category: "lifecycle",
        title: "Delete requested",
        description: "Removing deployment from the service inventory.",
        status: "warning",
        createdAt: new Date().toISOString(),
      });
      await sleep(800);
      deleteDeployment(deploymentId);
    } finally {
      busyRef.current = false;
      setLifecycleBusy(false);
    }
  }, [appendDeploymentLifecycleEvent, deleteDeployment, deploymentId, touch]);

  return { start, stop, remove, busy };
}