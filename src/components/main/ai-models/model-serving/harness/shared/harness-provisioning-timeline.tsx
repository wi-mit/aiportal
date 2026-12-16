"use client";

import SharedProvisioningTimeline, {
  type ProvisioningTimelineVariant,
} from "@/components/common/provisioning/provisioning-timeline";
import { HARNESS_PROVISIONING_STAGES } from "../mock/types";

interface HarnessProvisioningTimelineProps {
  stageIndex: number;
  failed: boolean;
  failedAtStage?: number;
  running?: boolean;
  variant?: ProvisioningTimelineVariant;
  followActiveStage?: boolean;
  showProgressHeader?: boolean;
  stageMs?: number;
}

export default function HarnessProvisioningTimeline(props: HarnessProvisioningTimelineProps) {
  return (
    <SharedProvisioningTimeline
      stageIds={HARNESS_PROVISIONING_STAGES}
      stagesNamespace="aiModels.modelServing.harness.provisioning.stages"
      stageStatusNamespace="aiModels.modelServing.harness.provisioning.stageStatus"
      {...props}
    />
  );
}