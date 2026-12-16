/** Mock infra demo: skip org-wide unique name enforcement (e.g. re-launch `gpu-training-01`). */
export const DEMO_ALLOW_DUPLICATE_INSTANCE_NAMES = true;

/** Instance name: 3–63 chars, lowercase, digits, hyphens; no leading/trailing hyphen, no `--`. */
export const INSTANCE_NAME_PATTERN = /^(?!.*--)[a-z0-9](?:[a-z0-9-]{1,61}[a-z0-9])?$/;

export function isValidInstanceName(value: string): boolean {
  if (value.length < 3 || value.length > 63) {
    return false;
  }
  return INSTANCE_NAME_PATTERN.test(value);
}

/** Friendly label from technical name (does not mutate user input). */
export function suggestDisplayNameFromInstanceName(instanceName: string): string {
  if (!instanceName.trim()) {
    return "";
  }
  return instanceName
    .split("-")
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

export function isInstanceNameTaken(
  name: string,
  existingNames: readonly string[],
  draftName?: string,
): boolean {
  if (DEMO_ALLOW_DUPLICATE_INSTANCE_NAMES) {
    return false;
  }
  const normalized = name.trim().toLowerCase();
  if (!normalized) {
    return false;
  }
  return existingNames.some((existing) => {
    const other = existing.toLowerCase();
    if (draftName && other === draftName.toLowerCase()) {
      return false;
    }
    return other === normalized;
  });
}