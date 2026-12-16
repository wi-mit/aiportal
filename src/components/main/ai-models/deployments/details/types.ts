export const DEPLOYMENT_DETAILS_TABS = [
  "overview",
  "playground",
  "api-access",
  "monitoring",
  "activity",
] as const;

export type DeploymentDetailsTab = (typeof DEPLOYMENT_DETAILS_TABS)[number];

const LEGACY_TAB_MAP: Record<string, DeploymentDetailsTab> = {
  test: "playground",
  logs: "activity",
  scaling: "overview",
};

export function parseDeploymentDetailsTab(value: string | null): DeploymentDetailsTab {
  if (value && DEPLOYMENT_DETAILS_TABS.includes(value as DeploymentDetailsTab)) {
    return value as DeploymentDetailsTab;
  }
  if (value && LEGACY_TAB_MAP[value]) {
    return LEGACY_TAB_MAP[value];
  }
  return "overview";
}