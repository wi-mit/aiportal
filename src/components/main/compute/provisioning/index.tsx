"use client";

import DashboardPageHero from "@/components/common/dashboard-page-hero";
import SectionCard from "@/components/common/section-card";
import ComputeProvisioningStatusHero from "./compute-provisioning-status-hero";
import ProvisioningFlowActionsBar from "@/components/common/provisioning/provisioning-flow-actions-bar";
import { getProvisioningViewState } from "@/components/common/provisioning/get-provisioning-view-state";
import { Link } from "@/i18n/navigation";
import { appPrimaryButtonClass } from "@/components/common/app-button-classes";
import { EyeIcon, ListIcon } from "@/icons";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { COMPUTE_PROVISIONING_STAGES } from "../mock/types";
import type { ComputeProvisioningStageId } from "../mock/types";
import { useComputeStore } from "../hooks/use-compute-store";
import { useComputeProvisioningSimulation } from "../hooks/use-compute-provisioning-simulation";
import { isFastDemoPace } from "@/lib/provisioning-demo-timing";
import { resolveComputeProvisioningStageMs } from "../lib/provisioning-demo-timing";
import { computeStatusTranslationKey } from "../shared/compute-status-badge";
import ComputeStatusBadge from "../shared/compute-status-badge";
import ComputeProvisioningPageSkeleton from "./provisioning-page-skeleton";
import ComputeProvisioningProgressPanel from "./provisioning-progress-panel";
import ComputeProvisioningInstanceSummary from "./provisioning-instance-summary";
import ComputeProvisioningSuccessDialog from "./compute-provisioning-success-dialog";
import ComputeProvisioningFailedView from "./provisioning-failed-view";

export default function ComputeProvisioningPage({ instanceId }: { instanceId: string }) {
  const t = useTranslations("compute.provisioning");
  const tStatus = useTranslations("compute.status");
  const searchParams = useSearchParams();
  const { getInstance, hydrated } = useComputeStore();

  const demoFailure =
    process.env.NODE_ENV === "development" && searchParams.get("demoFailure") === "1";

  const [successDialogOpen, setSuccessDialogOpen] = useState(false);

  const instance = hydrated ? getInstance(instanceId) : undefined;

  const stageMs =
    instance?.provisioning?.stageMs ??
    (process.env.NODE_ENV === "development" && searchParams.get("demoSlow") === "1"
      ? resolveComputeProvisioningStageMs("standard")
      : resolveComputeProvisioningStageMs("standard"));

  const { retry } = useComputeProvisioningSimulation({
    instanceId,
    demoFailure,
    stageMs,
  });

  const view = instance
    ? getProvisioningViewState({
        status: instance.lifecycleStatus,
        provisioning: instance.provisioning,
        stageIds: COMPUTE_PROVISIONING_STAGES,
        terminalStatus: "RUNNING",
        failedStatus: "FAILED",
        inProgressStatus: "PROVISIONING",
      })
    : null;

  useEffect(() => {
    if (view?.success) {
      setSuccessDialogOpen(true);
    }
  }, [view?.success]);

  if (!hydrated) {
    return <ComputeProvisioningPageSkeleton />;
  }

  if (!instance || !view) {
    return (
      <div className="space-y-4">
        <SectionCard title={t("notFoundTitle")} description={t("notFoundBody")}>
          <p className="text-sm text-muted-foreground-sm">{t("notFoundBody")}</p>
          <Link href="/compute/instances" className={appPrimaryButtonClass}>
            {t("backToList")}
          </Link>
        </SectionCard>
      </div>
    );
  }

  const statusLabel = tStatus(computeStatusTranslationKey(instance.lifecycleStatus));

  const heroTitle = view.success
    ? t("successTitle")
    : view.failed
      ? t("failureTitle")
      : t("settingUpTitle");
  const heroSubtitle = view.success
    ? t("successSubtitle")
    : view.failed
      ? t("failureSubtitle")
      : isFastDemoPace(instance.provisioning?.demoPace)
        ? `${t("settingUpDescription")} ${t("fastProvisioningActive")}`
        : t("settingUpDescription");

  const activeStageId = view.activeStageId as ComputeProvisioningStageId | undefined;
  const timelineRunning = view.success;

  return (
    <div className="min-w-0 pb-8">
      <DashboardPageHero
        breadcrumbLabel={t("breadcrumbLabel")}
        crumbs={[
          { label: t("crumbs.home"), href: "/" },
          { label: t("crumbs.instances"), href: "/compute/instances" },
          {
            label: instance.form.instanceName,
            href: `/compute/instances/${instanceId}`,
          },
          { label: t("crumbs.deployment") },
        ]}
        title={heroTitle}
        subtitle={heroSubtitle}
        action={
          <ComputeStatusBadge
            status={instance.lifecycleStatus}
            label={statusLabel}
          />
        }
      />

      {view.success ? (
        <>
          <ComputeProvisioningSuccessDialog
            open={successDialogOpen}
            onOpenChange={setSuccessDialogOpen}
            instance={instance}
            instanceId={instanceId}
            status={instance.lifecycleStatus}
            statusLabel={statusLabel}
          />
          <div className="space-y-6">
            <ComputeProvisioningStatusHero
              mode="success"
              instance={instance}
              status={instance.lifecycleStatus}
              statusLabel={statusLabel}
              stageCount={view.stageCount}
            />
            <div className="grid min-w-0 gap-6 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
              <ComputeProvisioningProgressPanel
                instance={instance}
                stageIndex={view.prov.stageIndex}
                failed={false}
                running={timelineRunning}
              />
              <ComputeProvisioningInstanceSummary
                instance={instance}
                instanceId={instanceId}
                status={instance.lifecycleStatus}
                statusLabel={statusLabel}
              />
            </div>
            <ProvisioningFlowActionsBar
              mode="success"
              actions={[
                {
                  href: `/compute/instances/${instanceId}`,
                  label: t("viewInstance"),
                  primary: true,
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
        </>
      ) : view.failed ? (
        <ComputeProvisioningFailedView
          instance={instance}
          instanceId={instanceId}
          status={instance.lifecycleStatus}
          statusLabel={statusLabel}
          stageIndex={view.prov.stageIndex}
          failedAtStage={view.failedAtStage ?? view.prov.stageIndex}
          onRetry={retry}
        />
      ) : (
        <div className="space-y-6">
          <ComputeProvisioningStatusHero
            mode="provisioning"
            instance={instance}
            status={instance.lifecycleStatus}
            statusLabel={statusLabel}
            activeStageId={activeStageId}
            activeStageNumber={view.activeStageNumber}
            stageCount={view.stageCount}
          />

          <div className="grid min-w-0 gap-6 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
            <ComputeProvisioningProgressPanel
              instance={instance}
              stageIndex={view.prov.stageIndex}
              failed={false}
              running={timelineRunning}
            />
            <ComputeProvisioningInstanceSummary
              instance={instance}
              instanceId={instanceId}
              status={instance.lifecycleStatus}
              statusLabel={statusLabel}
            />
          </div>

          <ProvisioningFlowActionsBar
            mode="provisioning"
            statusHint={t("runningHint")}
            leaveHint={t("leavePageHint")}
            actions={[
              {
                href: `/compute/instances/${instanceId}`,
                label: t("viewDetailsEarly"),
                icon: <EyeIcon className="size-4" />,
                msAuto: true,
              },
            ]}
          />
        </div>
      )}
    </div>
  );
}