"use client";

import SectionCard from "@/components/common/section-card";
import ComputeProvisioningTimeline from "../shared/provisioning-timeline";
import type { ComputeInstanceRecord } from "../mock/types";
import { useTranslations } from "next-intl";
import ComputeProvisioningDeploymentEvents from "./provisioning-deployment-events";

interface ComputeProvisioningProgressPanelProps {
  instance: ComputeInstanceRecord;
  stageIndex: number;
  failed: boolean;
  failedAtStage?: number;
  running?: boolean;
  showProgressHeader?: boolean;
}

export default function ComputeProvisioningProgressPanel({
  instance,
  stageIndex,
  failed,
  failedAtStage,
  running,
  showProgressHeader = true,
}: ComputeProvisioningProgressPanelProps) {
  const t = useTranslations("compute.provisioning");

  return (
    <SectionCard
      title={t("progressTitle")}
      description={t("progressSubtitle")}
      className="min-w-0"
    >
      <div>
        <ComputeProvisioningTimeline
          stageIndex={stageIndex}
          failed={failed}
          failedAtStage={failedAtStage}
          running={running}
          showProgressHeader={showProgressHeader}
          stageMs={instance.provisioning?.stageMs}
        />
        <ComputeProvisioningDeploymentEvents events={instance.activity} />
      </div>
    </SectionCard>
  );
}