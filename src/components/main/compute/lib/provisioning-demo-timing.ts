import { COMPUTE_PROVISIONING_STAGES } from "../mock/types";
import {
  PROVISIONING_FINAL_PAUSE_MS,
  PROVISIONING_TARGET_MS,
  resolveProvisioningStageMs as resolveStageMs,
  type ProvisioningDemoPace,
} from "@/lib/provisioning-demo-timing";

export {
  PROVISIONING_FINAL_PAUSE_MS,
  PROVISIONING_TARGET_MS,
  type ProvisioningDemoPace,
};

export function resolveComputeProvisioningStageMs(
  pace: ProvisioningDemoPace = "standard",
): number {
  return resolveStageMs(pace, COMPUTE_PROVISIONING_STAGES.length);
}