"use client";

import SectionCard from "@/components/common/section-card";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { ChevronDownIcon } from "@/icons";
import { PROVISIONING_STAGES } from "../mock/types";
import type { GpuInstanceRecord } from "../mock/types";
import ProvisioningStatusHero from "./provisioning-status-hero";
import ProvisioningProgressPanel from "./provisioning-progress-panel";
import ProvisioningInstanceSummary from "./provisioning-instance-summary";
import ProvisioningActionsBar from "./provisioning-actions-bar";
import { useTranslations } from "next-intl";

interface ProvisioningFailedViewProps {
  instance: GpuInstanceRecord;
  instanceId: string;
  statusLabel: string;
  stageIndex: number;
  failedAtStage: number;
  onRetry: () => void;
}

export default function ProvisioningFailedView({
  instance,
  instanceId,
  statusLabel,
  stageIndex,
  failedAtStage,
  onRetry,
}: ProvisioningFailedViewProps) {
  const t = useTranslations("gpuInstances.provisioning");
  const tStages = useTranslations("gpuInstances.provisioning.stages");
  const failedStageId = PROVISIONING_STAGES[failedAtStage];

  return (
    <div className="space-y-6">
      <ProvisioningStatusHero
        mode="failed"
        instance={instance}
        statusLabel={statusLabel}
        stageCount={PROVISIONING_STAGES.length}
      />

      <div className="grid min-w-0 gap-6 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
        <div className="space-y-6">
          <ProvisioningProgressPanel
            instance={instance}
            stageIndex={stageIndex}
            failed
            failedAtStage={failedAtStage}
          />

          <SectionCard title={t("recoveryTitle")} compact>
            <div className="space-y-3 p-4 text-sm text-muted-foreground-sm sm:p-6 sm:pt-0">
              <p>{t("recoveryBody")}</p>
              {failedStageId ? (
                <p>
                  <span className="font-medium text-brand-emphasis">{t("failedStageLabel")}: </span>
                  {tStages(failedStageId)}
                </p>
              ) : null}
            </div>
          </SectionCard>

          <Collapsible defaultOpen={false}>
            <SectionCard compact>
              <div className="p-4 sm:p-6">
                <CollapsibleTrigger className="flex w-full items-center justify-between gap-2 text-sm font-medium text-brand-emphasis">
                  {t("errorDetailsTitle")}
                  <ChevronDownIcon className="size-4 transition-transform duration-300 in-data-panel-open:rotate-180 motion-reduce:transition-none" />
                </CollapsibleTrigger>
                <CollapsibleContent>
                  <p className="mt-3 text-sm text-muted-foreground-sm">
                    {instance.provisioning?.failureMessage ?? t("failureGeneric")}
                  </p>
                </CollapsibleContent>
              </div>
            </SectionCard>
          </Collapsible>
        </div>

        <ProvisioningInstanceSummary
          instance={instance}
          instanceId={instanceId}
          statusLabel={statusLabel}
        />
      </div>

      <ProvisioningActionsBar instanceId={instanceId} mode="failed" onRetry={onRetry} />
    </div>
  );
}