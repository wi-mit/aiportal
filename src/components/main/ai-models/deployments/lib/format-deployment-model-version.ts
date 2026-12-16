/** User-facing model version label (hides legacy seed suffixes). */
export function formatDeploymentModelVersion(version: string | undefined): string {
  if (!version?.trim()) {
    return "—";
  }
  return version.replace(/-demo$/i, "").replace(/-showcase$/i, " showcase") || version;
}