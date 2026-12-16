"use client";

import SharedProvisioningTimeline, {
  type ProvisioningTimelineVariant,
} from "@/components/common/provisioning/provisioning-timeline";
import { ML_JOB_PROVISIONING_STAGES } from "../mock/types";

interface MlJobProvisioningTimelineProps {
  stageIndex: number;
  failed: boolean;
  failedAtStage?: number;
  running?: boolean;
  variant?: ProvisioningTimelineVariant;
  followActiveStage?: boolean;
  showProgressHeader?: boolean;
  stageMs?: number;
}

export default function MlJobProvisioningTimeline(props: MlJobProvisioningTimelineProps) {
  return (
    <SharedProvisioningTimeline
      stageIds={ML_JOB_PROVISIONING_STAGES}
      stagesNamespace="mlService.provisioning.stages"
      stageStatusNamespace="mlService.provisioning.stageStatus"
      {...props}
    />
  );
}