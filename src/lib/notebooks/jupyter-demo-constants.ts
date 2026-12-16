/** Seed notebook linked to the demo runtime in production when env is unset. */
export const DEFAULT_JUPYTER_DEMO_NOTEBOOK_ID = "nb-vision-lab";

/** Notebook “Compartment access” / Notebook Access URL — fixed production JupyterLab entry. */
export const NOTEBOOK_JUPYTER_LAB_PUBLIC_URL =
  "https://jupyter-nhai.defitech.net/lab" as const;

export const NOTEBOOK_JUPYTER_LAB_HEALTH_ORIGIN =
  "https://jupyter-nhai.defitech.net" as const;

/** Shown in portal when `JUPYTER_PREFER_HARDCODED_DEMO` is true (default). */
export const HARDCODED_JUPYTER_DEMO_PUBLIC_URL = NOTEBOOK_JUPYTER_LAB_PUBLIC_URL;

export const HARDCODED_JUPYTER_DEMO_HEALTH_URL = NOTEBOOK_JUPYTER_LAB_HEALTH_ORIGIN;

/** While the remote demo is hardcoded, every created notebook can use Workspace Access. */
export const JUPYTER_REMOTE_DEMO_LINKS_ALL_NOTEBOOKS = true;

/**
 * When true, in-code demo URL/token win over `.env.local` (`JUPYTER_DEMO_*`).
 * Set to `false` when wiring production env configuration.
 */
export const JUPYTER_PREFER_HARDCODED_DEMO = true;