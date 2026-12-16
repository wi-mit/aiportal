/** Opens a workspace URL (callers may append a short-lived token for demo Jupyter only). */
export function openNotebookWorkspaceWindow(url: string) {
  window.open(url, "_blank", "noopener,noreferrer");
}

/** Single launch boundary for local demo, tickets, or future SSO handoff. */
export function openNotebookWorkspace(url: string, onLaunched?: () => void) {
  openNotebookWorkspaceWindow(url);
  onLaunched?.();
}

export async function copyNotebookWorkspaceUrl(url: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(url);
    return true;
  } catch {
    return false;
  }
}