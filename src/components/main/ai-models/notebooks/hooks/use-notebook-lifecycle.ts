"use client";

import { useCallback, useRef } from "react";
import { PROVISIONING_FINAL_PAUSE_MS } from "@/lib/provisioning-demo-timing";
import {
  SERVICE_RESTART_STAGE_IDS,
  SERVICE_RESTART_STAGE_MS,
} from "@/lib/service-restart-stages";
import { useNotebooksStore } from "./use-notebooks-store";

const TRANSITION_MS = 700;
const RESTART_TRANSITION_MS =
  SERVICE_RESTART_STAGE_MS * SERVICE_RESTART_STAGE_IDS.length + PROVISIONING_FINAL_PAUSE_MS;

export function useNotebookLifecycle(notebookId: string) {
  const { updateStatus, appendActivity, getNotebook } = useNotebooksStore();
  const busyRef = useRef(false);

  const guard = useCallback(() => {
    if (busyRef.current) {
      return false;
    }
    busyRef.current = true;
    return true;
  }, []);

  const release = useCallback(() => {
    busyRef.current = false;
  }, []);

  const start = useCallback(() => {
    const notebook = getNotebook(notebookId);
    if (!notebook || notebook.status !== "stopped" || !guard()) {
      return;
    }
    updateStatus(notebookId, "starting", { workspaceReadiness: "preparing" });
    appendActivity(notebookId, {
      title: "Notebook starting",
      description: "Compute is starting.",
      status: "info",
    });
    window.setTimeout(() => {
      updateStatus(notebookId, "running", { workspaceReadiness: "ready" });
      appendActivity(notebookId, {
        title: "Notebook running",
        description: "Workspace preview is available.",
        status: "success",
      });
      release();
    }, TRANSITION_MS);
  }, [appendActivity, getNotebook, guard, notebookId, release, updateStatus]);

  const stop = useCallback(() => {
    const notebook = getNotebook(notebookId);
    if (!notebook || notebook.status !== "running" || !guard()) {
      return;
    }
    updateStatus(notebookId, "stopping", { workspaceReadiness: "unavailable" });
    appendActivity(notebookId, {
      title: "Notebook stopping",
      description: "Active sessions may be interrupted.",
      status: "warning",
    });
    window.setTimeout(() => {
      updateStatus(notebookId, "stopped", { workspaceReadiness: "unavailable" });
      appendActivity(notebookId, {
        title: "Notebook stopped",
        description: "Compute released. Storage policy applies to workspace files.",
        status: "info",
      });
      release();
    }, TRANSITION_MS);
  }, [appendActivity, getNotebook, guard, notebookId, release, updateStatus]);

  const restart = useCallback((): Promise<void> => {
    const notebook = getNotebook(notebookId);
    if (!notebook || notebook.status !== "running" || !guard()) {
      return Promise.resolve();
    }
    updateStatus(notebookId, "restarting", { workspaceReadiness: "preparing" });
    appendActivity(notebookId, {
      title: "Notebook restarting",
      description: "Sessions may be interrupted.",
      status: "warning",
    });
    return new Promise((resolve) => {
      window.setTimeout(() => {
        updateStatus(notebookId, "running", { workspaceReadiness: "ready" });
        appendActivity(notebookId, {
          title: "Notebook running",
          description: "Restart completed.",
          status: "success",
        });
        release();
        resolve();
      }, RESTART_TRANSITION_MS);
    });
  }, [appendActivity, getNotebook, guard, notebookId, release, updateStatus]);

  return { start, stop, restart, isBusy: () => busyRef.current };
}