"use client";

import SectionCard from "@/components/common/section-card";
import ProvisioningStatusHeroCard from "@/components/common/provisioning/provisioning-status-hero-card";
import ProvisioningFlowActionsBar from "@/components/common/provisioning/provisioning-flow-actions-bar";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { ChevronDownIcon } from "@/icons";
import { COMPUTE_PROVISIONING_STAGES } from "../mock/types";
import type { ComputeInstanceRecord } from "../mock/types";
import type { ComputeLifecycleStatus } from "../mock/types";
import ComputeStatusBadge from "../shared/compute-status-badge";
import { useTranslations } from "next-intl";
import ComputeProvisioningProgressPanel from "./provisioning-progress-panel";
import ComputeProvisioningInstanceSummary from "./provisioning-instance-summary";
import { EyeIcon, ListIcon } from "@/icons";

interface ComputeProvisioningFailedViewProps {
  instance: ComputeInstanceRecord;
  instanceId: string;
  status: ComputeLifecycleStatus;
  statusLabel: string;
  stageIndex: number;
  failedAtStage: number;
  onRetry: () => void;
}

export default function ComputeProvisioningFailedView({
  instance,
  instanceId,
  status,
  statusLabel,
  stageIndex,
  failedAtStage,
  onRetry,
}: ComputeProvisioningFailedViewProps) {
  const t = useTranslations("compute.provisioning");
  const tStages = useTranslations("compute.provisioning.stages");
  const failedStageId = COMPUTE_PROVISIONING_STAGES[failedAtStage];

  return (
    <div className="space-y-6">
      <ProvisioningStatusHeroCard
        mode="failed"
        heading={t("hero.failureHeading")}
        body={t("hero.failureBody")}
        resourceName={instance.form.instanceName}
        resourceMeta={instance.id}
        badge={<ComputeStatusBadge status={status} label={statusLabel} />}
      />

      <div className="grid min-w-0 gap-6 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
        <div className="space-y-6">
          <ComputeProvisioningProgressPanel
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

        <ComputeProvisioningInstanceSummary
          instance={instance}
          instanceId={instanceId}
          status={status}
          statusLabel={statusLabel}
        />
      </div>

      <ProvisioningFlowActionsBar
        mode="failed"
        onRetry={onRetry}
        retryLabel={t("retryDemo")}
        actions={[
          {
            href: `/compute/instances/${instanceId}`,
            label: t("viewInstanceDetails"),
            icon: <EyeIcon className="size-4" />,
          },
          {
            href: "/compute/instances",
            label: t("backToList"),
            icon: <ListIcon className="size-4" />,
          },
        ]}
      />
    </div>
  );
}