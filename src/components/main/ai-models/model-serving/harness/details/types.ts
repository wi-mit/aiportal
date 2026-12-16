export const HARNESS_DETAILS_TABS = [
  "overview",
  "models",
  "playground",
  "api-access",
  "monitoring",
  "activity",
] as const;

export type HarnessDetailsTab = (typeof HARNESS_DETAILS_TABS)[number];

export function parseHarnessDetailsTab(value: string | null): HarnessDetailsTab {
  if (value && HARNESS_DETAILS_TABS.includes(value as HarnessDetailsTab)) {
    return value as HarnessDetailsTab;
  }
  return "overview";
}