import type { GpuInstanceRecord } from "../mock/types";
import { PROVISIONING_STAGES } from "../mock/types";
import { getProvisioningViewState as getSharedViewState } from "@/components/common/provisioning/get-provisioning-view-state";

export function getProvisioningViewState(instance: GpuInstanceRecord) {
  return getSharedViewState({
    status: instance.status,
    provisioning: instance.provisioning,
    stageIds: PROVISIONING_STAGES,
    terminalStatus: "running",
    failedStatus: "failed",
    inProgressStatus: "provisioning",
  });
}