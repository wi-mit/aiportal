import {
  DEFAULT_JUPYTER_DEMO_NOTEBOOK_ID,
  JUPYTER_REMOTE_DEMO_LINKS_ALL_NOTEBOOKS,
} from "@/lib/notebooks/jupyter-demo-constants";

export { DEFAULT_JUPYTER_DEMO_NOTEBOOK_ID };

export type JupyterDemoHealthPayload = {
  status: "ready" | "unavailable" | "not_configured";
  openUrl?: string;
  linkedNotebookId: string;
  runtimeLabel: string;
  accessTokenConfigured?: boolean;
};

export type JupyterRuntimeStatus =
  | "not_connected"
  | "checking"
  | "ready"
  | "unavailable"
  | "error"
  | "not_configured";

export function isJupyterDemoNotebook(notebookId: string, linkedId?: string): boolean {
  const id = notebookId.trim();
  if (!id) {
    return false;
  }
  if (JUPYTER_REMOTE_DEMO_LINKS_ALL_NOTEBOOKS) {
    return true;
  }
  if (process.env.NODE_ENV === "development") {
    return true;
  }
  return id === (linkedId ?? DEFAULT_JUPYTER_DEMO_NOTEBOOK_ID);
}

export function mapHealthToRuntimeStatus(
  payload: JupyterDemoHealthPayload | null,
  linked: boolean,
): JupyterRuntimeStatus {
  if (!linked) {
    return "not_connected";
  }
  if (!payload) {
    return "checking";
  }
  if (payload.status === "ready") {
    return "ready";
  }
  if (payload.status === "not_configured") {
    return "not_configured";
  }
  return "unavailable";
}

export const JUPYTER_DEMO_RUNTIME_DESCRIPTOR = {
  execution: "python3-cpu",
  gpuConnected: false,
  label: "NHAi JupyterLab",
} as const;