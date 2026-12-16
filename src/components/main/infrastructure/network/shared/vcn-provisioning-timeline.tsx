"use client";

import SharedProvisioningTimeline, {
  type ProvisioningTimelineVariant,
} from "@/components/common/provisioning/provisioning-timeline";
import { VCN_PROVISIONING_STAGES } from "../mock/types";

interface VcnProvisioningTimelineProps {
  stageIndex: number;
  failed: boolean;
  failedAtStage?: number;
  running?: boolean;
  variant?: ProvisioningTimelineVariant;
  followActiveStage?: boolean;
  showProgressHeader?: boolean;
  stageMs?: number;
}

export default function VcnProvisioningTimeline(props: VcnProvisioningTimelineProps) {
  return (
    <SharedProvisioningTimeline
      stageIds={VCN_PROVISIONING_STAGES}
      stagesNamespace="network.provisioning.stages"
      stageStatusNamespace="network.provisioning.stageStatus"
      {...props}
    />
  );
}