"use client";

import SharedProvisioningTimeline, {
  type ProvisioningTimelineVariant,
} from "@/components/common/provisioning/provisioning-timeline";
import { DEPLOYMENT_PROVISIONING_STAGES } from "../mock/types";

interface DeploymentProvisioningTimelineProps {
  stageIndex: number;
  failed: boolean;
  failedAtStage?: number;
  running?: boolean;
  variant?: ProvisioningTimelineVariant;
  followActiveStage?: boolean;
  showProgressHeader?: boolean;
  stageMs?: number;
}

export default function DeploymentProvisioningTimeline(
  props: DeploymentProvisioningTimelineProps,
) {
  return (
    <SharedProvisioningTimeline
      stageIds={DEPLOYMENT_PROVISIONING_STAGES}
      stagesNamespace="aiModels.deployments.provisioning.stages"
      {...props}
    />
  );
}