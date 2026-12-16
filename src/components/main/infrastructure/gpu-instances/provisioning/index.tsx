"use client";

import DashboardPageHero from "@/components/common/dashboard-page-hero";
import SectionCard from "@/components/common/section-card";
import { Link } from "@/i18n/navigation";
import { appPrimaryButtonClass } from "@/components/common/app-button-classes";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { useGpuInstancesStore } from "../hooks/use-gpu-instances-store";
import { useProvisioningSimulation } from "../hooks/use-provisioning-simulation";
import { deriveSshReachability } from "../lib/instance-access";
import GpuInstanceStatusBadge from "../shared/gpu-instance-status-badge";
import ProvisioningPageSkeleton from "./provisioning-page-skeleton";
import ProvisioningStatusHero from "./provisioning-status-hero";
import ProvisioningProgressPanel from "./provisioning-progress-panel";
import ProvisioningInstanceSummary from "./provisioning-instance-summary";
import ProvisioningActionsBar from "./provisioning-actions-bar";
import ProvisioningSuccessDialog from "./provisioning-success-dialog";
import ProvisioningFailedView from "./provisioning-failed-view";
import { isFastDemoPace } from "@/lib/provisioning-demo-timing";
import { resolveProvisioningStageMs } from "../lib/provisioning-demo-timing";
import { getProvisioningViewState } from "./provisioning-view-state";
import type { ProvisioningStageId } from "../mock/types";

interface GpuProvisioningPageProps {
  instanceId: string;
}

export default function GpuProvisioningPage({ instanceId }: GpuProvisioningPageProps) {
  const t = useTranslations("gpuInstances.provisioning");
  const tStatus = useTranslations("gpuInstances.status");
  const searchParams = useSearchParams();
  const { getInstance, hydrated, securityGroups, sshKeys } = useGpuInstancesStore();

  const demoFailure =
    process.env.NODE_ENV === "development" && searchParams.get("demoFailure") === "1";

  const [successDialogOpen, setSuccessDialogOpen] = useState(false);

  const instance = hydrated ? getInstance(instanceId) : undefined;

  const stageMs =
    instance?.provisioning?.stageMs ??
    (process.env.NODE_ENV === "development" && searchParams.get("demoSlow") === "1"
      ? resolveProvisioningStageMs("standard")
      : resolveProvisioningStageMs("standard"));

  const { retry } = useProvisioningSimulation({
    instanceId,
    demoFailure,
    stageMs,
  });
  const view = instance ? getProvisioningViewState(instance) : null;

  useEffect(() => {
    if (view?.success) {
      setSuccessDialogOpen(true);
    }
  }, [view?.success]);

  if (!hydrated) {
    return <ProvisioningPageSkeleton />;
  }

  if (!instance || !view) {
    return (
      <div className="space-y-4">
        <SectionCard title={t("notFoundTitle")} description={t("notFoundBody")}>
          <p className="text-sm text-muted-foreground-sm">{t("notFoundBody")}</p>
          <Link href="/infrastructure/gpu-instances" className={appPrimaryButtonClass}>
            {t("backToList")}
          </Link>
        </SectionCard>
      </div>
    );
  }

  const statusLabel = tStatus(instance.status);
  const hasSshKey = sshKeys.some((k) => k.id === instance.form.sshKeyId);
  const reachability = deriveSshReachability(instance, securityGroups, hasSshKey);
  const showConnect = reachability === "ready";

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

  return (
    <div className="min-w-0 pb-8">
      <DashboardPageHero
        breadcrumbLabel={t("breadcrumbLabel")}
        crumbs={[
          { label: t("crumbs.home"), href: "/" },
          {
            label: t("crumbs.gpuInstances"),
            href: "/infrastructure/gpu-instances",
          },
          { label: t("crumbs.deployment") },
        ]}
        title={heroTitle}
        subtitle={heroSubtitle}
        action={
          <GpuInstanceStatusBadge status={instance.status} label={statusLabel} />
        }
      />

      {view.success ? (
        <>
          <ProvisioningSuccessDialog
            open={successDialogOpen}
            onOpenChange={setSuccessDialogOpen}
            instance={instance}
            instanceId={instanceId}
            statusLabel={statusLabel}
            showConnect={showConnect}
          />
          <div className="space-y-6">
            <ProvisioningStatusHero
              mode="success"
              instance={instance}
              statusLabel={statusLabel}
              stageCount={view.stageCount}
            />
            <div className="grid min-w-0 gap-6 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
              <ProvisioningProgressPanel
                instance={instance}
                stageIndex={view.prov.stageIndex}
                failed={false}
                running
              />
              <ProvisioningInstanceSummary
                instance={instance}
                instanceId={instanceId}
                statusLabel={statusLabel}
              />
            </div>
            <ProvisioningActionsBar
              instanceId={instanceId}
              mode="success"
              showConnect={showConnect}
            />
          </div>
        </>
      ) : view.failed ? (
        <ProvisioningFailedView
          instance={instance}
          instanceId={instanceId}
          statusLabel={statusLabel}
          stageIndex={view.prov.stageIndex}
          failedAtStage={view.failedAtStage ?? view.prov.stageIndex}
          onRetry={retry}
        />
      ) : (
        <div className="space-y-6">
          <ProvisioningStatusHero
            mode="provisioning"
            instance={instance}
            statusLabel={statusLabel}
            activeStageId={view.activeStageId as ProvisioningStageId | undefined}
            activeStageNumber={view.activeStageNumber}
            stageCount={view.stageCount}
          />

          <div className="grid min-w-0 gap-6 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
            <div>
              <ProvisioningProgressPanel
                instance={instance}
                stageIndex={view.prov.stageIndex}
                failed={false}
              />
            </div>
            <ProvisioningInstanceSummary
              instance={instance}
              instanceId={instanceId}
              statusLabel={statusLabel}
            />
          </div>

          <ProvisioningActionsBar
            instanceId={instanceId}
            mode="provisioning"
            statusHint={t("runningHint")}
            leaveHint={t("leavePageHint")}
          />
        </div>
      )}
    </div>
  );
}