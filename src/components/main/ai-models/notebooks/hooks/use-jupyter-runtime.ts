"use client";

import { useCallback, useEffect, useState } from "react";
import {
  HARDCODED_JUPYTER_DEMO_PUBLIC_URL,
  JUPYTER_PREFER_HARDCODED_DEMO,
} from "@/lib/notebooks/jupyter-demo-constants";
import {
  DEFAULT_JUPYTER_DEMO_NOTEBOOK_ID,
  isJupyterDemoNotebook,
  mapHealthToRuntimeStatus,
  type JupyterDemoHealthPayload,
  type JupyterRuntimeStatus,
} from "../lib/jupyter-demo";
import {
  buildJupyterLabLaunchUrl,
  fetchJupyterDemoAccessToken,
} from "../lib/jupyter-demo-access";
import { openNotebookWorkspace } from "../lib/open-notebook-workspace";
import { useNotebooksStore } from "./use-notebooks-store";

const POLL_MS = 20_000;

interface JupyterRuntimeState {
  linked: boolean;
  status: JupyterRuntimeStatus;
  openUrl: string | null;
  linkedNotebookId: string;
  runtimeLabel: string | null;
  accessTokenConfigured: boolean;
  refresh: () => Promise<void>;
  checkConnection: () => Promise<void>;
  openJupyterLab: () => void;
  checking: boolean;
}

export function useJupyterRuntime(notebookId: string): JupyterRuntimeState {
  const { appendActivity } = useNotebooksStore();
  const [health, setHealth] = useState<JupyterDemoHealthPayload | null>(null);
  const [checking, setChecking] = useState(false);
  const linkedNotebookId = health?.linkedNotebookId ?? DEFAULT_JUPYTER_DEMO_NOTEBOOK_ID;
  const linked = isJupyterDemoNotebook(notebookId, linkedNotebookId);

  const refresh = useCallback(async () => {
    setChecking(true);
    try {
      const response = await fetch("/api/notebooks/jupyter-demo/health", {
        cache: "no-store",
      });
      if (!response.ok) {
        setHealth(null);
        return;
      }
      const payload = (await response.json()) as JupyterDemoHealthPayload;
      setHealth(payload);
    } catch {
      setHealth(null);
    } finally {
      setChecking(false);
    }
  }, []);

  const checkConnection = useCallback(async () => {
    setChecking(true);
    try {
      const response = await fetch("/api/notebooks/jupyter-demo/health", {
        cache: "no-store",
      });
      if (!response.ok) {
        setHealth(null);
        return;
      }
      const payload = (await response.json()) as JupyterDemoHealthPayload;
      setHealth(payload);
      if (isJupyterDemoNotebook(notebookId, payload.linkedNotebookId)) {
        appendActivity(notebookId, {
          title: "JupyterLab demo connection checked",
          description:
            payload.status === "ready"
              ? "Development JupyterLab service responded."
              : "Development JupyterLab service is not reachable.",
          status: payload.status === "ready" ? "success" : "warning",
        });
      }
    } catch {
      setHealth(null);
    } finally {
      setChecking(false);
    }
  }, [appendActivity, notebookId]);

  useEffect(() => {
    void refresh();
    const interval = window.setInterval(() => {
      void refresh();
    }, POLL_MS);
    return () => window.clearInterval(interval);
  }, [refresh]);

  const status: JupyterRuntimeStatus = checking && !health
    ? "checking"
    : mapHealthToRuntimeStatus(health, linked);

  const resolvedOpenUrl =
    linked &&
    (JUPYTER_PREFER_HARDCODED_DEMO
      ? HARDCODED_JUPYTER_DEMO_PUBLIC_URL
      : health?.openUrl || null);

  const openJupyterLab = useCallback(() => {
    void (async () => {
      const url = JUPYTER_PREFER_HARDCODED_DEMO
        ? HARDCODED_JUPYTER_DEMO_PUBLIC_URL
        : health?.openUrl;
      if (!url || status !== "ready" || !linked) {
        return;
      }
      let launchUrl = url;
      if (JUPYTER_PREFER_HARDCODED_DEMO) {
        const token = await fetchJupyterDemoAccessToken(notebookId);
        if (token) {
          launchUrl = buildJupyterLabLaunchUrl(url, token);
        }
      }
      openNotebookWorkspace(launchUrl);
      appendActivity(notebookId, {
        title: "JupyterLab workspace opened",
        description: "Opened JupyterLab with demo token authentication.",
        status: "info",
        actor: "You",
      });
    })();
  }, [appendActivity, health?.openUrl, linked, notebookId, status]);

  return {
    linked,
    status,
    openUrl: resolvedOpenUrl || null,
    linkedNotebookId: health?.linkedNotebookId ?? DEFAULT_JUPYTER_DEMO_NOTEBOOK_ID,
    runtimeLabel: health?.runtimeLabel ?? null,
    accessTokenConfigured: Boolean(health?.accessTokenConfigured),
    refresh,
    checkConnection,
    openJupyterLab,
    checking,
  };
}