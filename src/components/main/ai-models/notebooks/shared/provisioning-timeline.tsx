"use client";

import SharedProvisioningTimeline, {
  type ProvisioningTimelineVariant,
} from "@/components/common/provisioning/provisioning-timeline";
import { NOTEBOOK_PROVISIONING_STAGES } from "../mock/types";

interface NotebookProvisioningTimelineProps {
  stageIndex: number;
  failed: boolean;
  failedAtStage?: number;
  running?: boolean;
  variant?: ProvisioningTimelineVariant;
  followActiveStage?: boolean;
  showProgressHeader?: boolean;
  stageMs?: number;
}

export default function NotebookProvisioningTimeline(props: NotebookProvisioningTimelineProps) {
  return (
    <SharedProvisioningTimeline
      stageIds={NOTEBOOK_PROVISIONING_STAGES}
      stagesNamespace="aiModels.notebooks.provisioning.stages"
      {...props}
    />
  );
}