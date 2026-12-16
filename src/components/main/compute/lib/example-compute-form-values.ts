import type { ComputeInstanceFormValues } from "./schema";
import { buildDefaultComputeFormValues } from "./schema";

export function buildExampleComputeFormValues(
  compartmentId: string,
): ComputeInstanceFormValues {
  return {
    ...buildDefaultComputeFormValues(compartmentId),
    instanceName: "gpu-compute-prod-01",
    capacityType: "ON_DEMAND",
    placementPreferencesEnabled: false,
    placementResident: false,
    placementAntiAffinity: false,
    faultDomainId: "platform-selected",
    placementPreferences: [],
  };
}