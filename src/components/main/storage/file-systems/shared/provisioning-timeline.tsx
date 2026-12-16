"use client";

import SharedProvisioningTimeline, {
  type ProvisioningTimelineVariant,
} from "@/components/common/provisioning/provisioning-timeline";
import { FILE_SYSTEM_PROVISIONING_STAGES } from "../mock/types";

interface FileSystemProvisioningTimelineProps {
  stageIndex: number;
  failed: boolean;
  failedAtStage?: number;
  running?: boolean;
  variant?: ProvisioningTimelineVariant;
  followActiveStage?: boolean;
  showProgressHeader?: boolean;
  stageMs?: number;
}

export default function FileSystemProvisioningTimeline(
  props: FileSystemProvisioningTimelineProps,
) {
  return (
    <SharedProvisioningTimeline
      stageIds={FILE_SYSTEM_PROVISIONING_STAGES}
      stagesNamespace="fileSystems.provisioning.stages"
      stageStatusNamespace="fileSystems.provisioning.stageStatus"
      {...props}
    />
  );
}