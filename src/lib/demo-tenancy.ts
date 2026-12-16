/** Canonical GITEX compartment + region for the customer console. */

/** Demo tenant organization label (billing, compute/GPU overview, seeds). */
export const DEMO_ORGANIZATION_DISPLAY_NAME = "Customer LLC";

export const DEMO_COMPARTMENT_ID = "proj-gitex-production";
export const DEMO_COMPARTMENT_DISPLAY = "GITEX Production";
export const DEMO_REGION_ID = "aiportal-dso-dubai";
export const DEMO_REGION_LABEL = "DeFiTech DSO Dubai";

export const DEMO_VCN_ID = "production-vpc";
export const DEMO_VCN_DISPLAY = "GITEX private network";
export const DEMO_SUBNET_ID = "prod-private-a";

export const DEMO_OVERVIEW_COMPARTMENT_FILTER_ID = "gitex";
export const DEMO_OVERVIEW_REGION_FILTER_ID = "dubai";

const LEGACY_COMPARTMENT_IDS = new Set([
  "proj-ai-research",
  "proj-vision-lab",
  "ai-research",
  "production",
  "development",
  "gitex",
  "proj-gitex-production",
  "proj-GITEX-production",
  "proj-getex-production",
  "proj-gitex-demo",
]);

export function normalizeCompartmentId(id: string | undefined | null): string {
  if (!id || LEGACY_COMPARTMENT_IDS.has(id)) {
    return DEMO_COMPARTMENT_ID;
  }
  return id;
}

export function compartmentDisplayLabel(id: string | undefined | null): string {
  if (!id || LEGACY_COMPARTMENT_IDS.has(id) || id === DEMO_COMPARTMENT_ID) {
    return DEMO_COMPARTMENT_DISPLAY;
  }
  return id;
}