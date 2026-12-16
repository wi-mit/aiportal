"use client";

import SharedProvisioningTimeline, {
  type ProvisioningTimelineVariant,
} from "@/components/common/provisioning/provisioning-timeline";
import { PROVISIONING_STAGES } from "../mock/types";

export type GpuProvisioningTimelineVariant = ProvisioningTimelineVariant;

interface ProvisioningTimelineProps {
  stageIndex: number;
  failed: boolean;
  failedAtStage?: number;
  running?: boolean;
  variant?: GpuProvisioningTimelineVariant;
  followActiveStage?: boolean;
  showProgressHeader?: boolean;
  stageMs?: number;
}

export default function ProvisioningTimeline(props: ProvisioningTimelineProps) {
  return (
    <SharedProvisioningTimeline
      stageIds={PROVISIONING_STAGES}
      stagesNamespace="gpuInstances.provisioning.stages"
      stageStatusNamespace="gpuInstances.provisioning.stageStatus"
      {...props}
    />
  );
}