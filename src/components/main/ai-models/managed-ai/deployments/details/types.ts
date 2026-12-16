export const MANAGED_AI_ENDPOINT_TABS = [
  "overview",
  "playground",
  "api-access",
  "monitoring",
  "reports",
  "activity",
] as const;

export type ManagedAiEndpointDetailsTab = (typeof MANAGED_AI_ENDPOINT_TABS)[number];

export function parseManagedAiEndpointTab(
  value: string | null,
): ManagedAiEndpointDetailsTab {
  if (value && (MANAGED_AI_ENDPOINT_TABS as readonly string[]).includes(value)) {
    return value as ManagedAiEndpointDetailsTab;
  }
  return "overview";
}