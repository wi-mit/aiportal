/** Append Jupyter token so Lab opens without the default login (localhost) help page. */
export function buildJupyterLabLaunchUrl(labUrl: string, token: string): string {
  try {
    const url = new URL(labUrl);
    url.searchParams.set("token", token.trim());
    return url.toString();
  } catch {
    return labUrl;
  }
}

export async function fetchJupyterDemoAccessToken(notebookId: string): Promise<string | null> {
  try {
    const response = await fetch(
      `/api/notebooks/jupyter-demo/access-token?notebookId=${encodeURIComponent(notebookId)}`,
      { cache: "no-store" },
    );
    if (!response.ok) {
      return null;
    }
    const payload = (await response.json()) as { available?: boolean; token?: string };
    return payload.available && payload.token ? payload.token : null;
  } catch {
    return null;
  }
}