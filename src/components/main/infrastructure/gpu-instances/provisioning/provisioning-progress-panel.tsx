"use client";

import SectionCard from "@/components/common/section-card";
import ProvisioningTimeline from "../shared/provisioning-timeline";
import ProvisioningDeploymentEvents from "./provisioning-deployment-events";
import type { GpuInstanceRecord } from "../mock/types";
import { useTranslations } from "next-intl";

interface ProvisioningProgressPanelProps {
  instance: GpuInstanceRecord;
  stageIndex: number;
  failed: boolean;
  failedAtStage?: number;
  running?: boolean;
  showProgressHeader?: boolean;
}

export default function ProvisioningProgressPanel({
  instance,
  stageIndex,
  failed,
  failedAtStage,
  running,
  showProgressHeader = true,
}: ProvisioningProgressPanelProps) {
  const t = useTranslations("gpuInstances.provisioning");

  return (
    <SectionCard
      title={t("progressTitle")}
      description={t("progressSubtitle")}
      className="min-w-0"
    >
      <div>
        <ProvisioningTimeline
          stageIndex={stageIndex}
          failed={failed}
          failedAtStage={failedAtStage}
          running={running}
          showProgressHeader={showProgressHeader}
          stageMs={instance.provisioning?.stageMs}
        />
        <ProvisioningDeploymentEvents events={instance.activity ?? []} />
      </div>
    </SectionCard>
  );
}