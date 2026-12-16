"use client";

import SharedProvisioningTimeline, {
  type ProvisioningTimelineVariant,
} from "@/components/common/provisioning/provisioning-timeline";
import { COMPUTE_PROVISIONING_STAGES } from "../mock/types";

export type ComputeProvisioningTimelineVariant = ProvisioningTimelineVariant;

interface ComputeProvisioningTimelineProps {
  stageIndex: number;
  failed: boolean;
  failedAtStage?: number;
  running?: boolean;
  variant?: ComputeProvisioningTimelineVariant;
  followActiveStage?: boolean;
  showProgressHeader?: boolean;
  stageMs?: number;
}

export default function ComputeProvisioningTimeline(props: ComputeProvisioningTimelineProps) {
  return (
    <SharedProvisioningTimeline
      stageIds={COMPUTE_PROVISIONING_STAGES}
      stagesNamespace="compute.provisioning.stages"
      stageStatusNamespace="compute.provisioning.stageStatus"
      {...props}
    />
  );
}