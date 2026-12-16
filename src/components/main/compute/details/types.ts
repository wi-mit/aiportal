export const COMPUTE_DETAILS_TABS = [
  "overview",
  "monitoring",
  "networking",
  "storage",
  "access",
  "activity",
] as const;

export type ComputeDetailsTab = (typeof COMPUTE_DETAILS_TABS)[number];

export function parseComputeDetailsTab(value: string | null): ComputeDetailsTab {
  if (value && COMPUTE_DETAILS_TABS.includes(value as ComputeDetailsTab)) {
    return value as ComputeDetailsTab;
  }
  return "overview";
}