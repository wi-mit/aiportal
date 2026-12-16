"use client";

import DashboardPageHero from "@/components/common/dashboard-page-hero";
import SectionCard from "@/components/common/section-card";
import KeyValueRow from "@/components/common/key-value-row";
import ProvisioningFlowActionsBar from "@/components/common/provisioning/provisioning-flow-actions-bar";
import ProvisioningStatusHeroCard from "@/components/common/provisioning/provisioning-status-hero-card";
import { getProvisioningViewState } from "@/components/common/provisioning/get-provisioning-view-state";
import { appPrimaryButtonClass } from "@/components/common/app-button-classes";
import { Link } from "@/i18n/navigation";
import { EyeIcon, ListIcon } from "@/icons";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import VcnProvisioningSuccessDialog from "./vcn-provisioning-success-dialog";
import { getCompartmentLabel } from "@/components/main/compute/lib/compartments";
import { useNetworkStore } from "../hooks/use-network-store";
import { useVcnProvisioningSimulation } from "../hooks/use-vcn-provisioning-simulation";
import { VCN_PROVISIONING_STAGES } from "../mock/types";
import type { VcnProvisioningStageId } from "../mock/types";
import { formatVcnCidrDisplay } from "../lib/vcn-cidr";
import VcnStatusBadge from "../shared/vcn-status-badge";
import VcnProvisioningTimeline from "../shared/vcn-provisioning-timeline";
import {
  isFastDemoPace,
  resolveProvisioningStageMs,
} from "@/lib/provisioning-demo-timing";

export default function VcnProvisioning({ vcnId }: { vcnId: string }) {
  const t = useTranslations("network.provisioning");
  const tList = useTranslations("network.listing");
  const tStages = useTranslations("network.provisioning.stages");
  const tCommon = useTranslations("common");
  const { hydrated, getVcn } = useNetworkStore();
  const vcn = hydrated ? getVcn(vcnId) : undefined;

  const stageMs =
    vcn?.provisioning?.stageMs ??
    resolveProvisioningStageMs("standard", VCN_PROVISIONING_STAGES.length);

  const { retry } = useVcnProvisioningSimulation({ vcnId, stageMs });
  const [successDialogOpen, setSuccessDialogOpen] = useState(false);

  const view =
    vcn && vcn.provisioning
      ? getProvisioningViewState({
          status:
            vcn.lifecycleStatus === "AVAILABLE"
              ? "AVAILABLE"
              : vcn.lifecycleStatus === "FAILED"
                ? "FAILED"
                : "PROVISIONING",
          provisioning: vcn.provisioning,
          stageIds: VCN_PROVISIONING_STAGES,
          terminalStatus: "AVAILABLE",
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
    return (
      <div className="p-8 text-center text-sm text-muted-foreground-sm">{t("loading")}</div>
    );
  }

  if (!vcn || !view) {
    return (
      <div className="space-y-4 p-8 text-center">
        <p className="text-sm text-muted-foreground-sm">{t("notFound")}</p>
        <Link href="/infrastructure/network" className={appPrimaryButtonClass}>
          {t("backToListing")}
        </Link>
      </div>
    );
  }

  const activeStageId = view.activeStageId as VcnProvisioningStageId | undefined;
  const heroMode = view.success ? "success" : view.failed ? "failed" : "provisioning";
  const heroHeading =
    heroMode === "success"
      ? t("hero.successHeading")
      : heroMode === "failed"
        ? t("hero.failureHeading")
        : t("hero.provisioningHeading");
  const heroBody =
    heroMode === "success"
      ? t("hero.successBody")
      : heroMode === "failed"
        ? t("hero.failureBody")
        : activeStageId && tStages.has(`descriptions.${activeStageId}`)
          ? tStages(`descriptions.${activeStageId}` as never)
          : t("hero.provisioningBody");

  const heroSubtitle =
    view.success || view.failed
      ? undefined
      : isFastDemoPace(vcn.provisioning?.demoPace)
        ? `${t("settingUpDescription")} ${t("fastProvisioningActive")}`
        : t("settingUpDescription");

  const stepLine =
    view.inProgress && view.activeStageNumber != null && activeStageId
      ? tStages("progressActiveStep", {
          current: view.activeStageNumber,
          total: view.stageCount,
          stageTitle: tStages(activeStageId),
        })
      : undefined;

  const pageTitle = view.success
    ? t("successTitle")
    : view.failed
      ? t("failureTitle")
      : t("settingUpTitle");

  return (
    <div className="min-w-0 space-y-6 pb-8">
      {view.success ? (
        <VcnProvisioningSuccessDialog
          open={successDialogOpen}
          onOpenChange={setSuccessDialogOpen}
          vcn={vcn}
          vcnId={vcnId}
        />
      ) : null}
      <DashboardPageHero
        breadcrumbLabel={t("title")}
        title={pageTitle}
        subtitle={heroSubtitle}
        crumbs={[
          { label: tCommon("home"), href: "/" },
          { label: tList("title"), href: "/infrastructure/network" },
          { label: vcn.displayName },
        ]}
        action={<VcnStatusBadge status={vcn.lifecycleStatus} />}
      />

      <ProvisioningStatusHeroCard
        mode={heroMode}
        heading={heroHeading}
        body={heroBody}
        resourceName={vcn.displayName}
        resourceMeta={getCompartmentLabel(vcn.compartmentId)}
        badge={<VcnStatusBadge status={vcn.lifecycleStatus} />}
        stepLine={stepLine}
      />

      <div className="grid min-w-0 gap-6 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
        <SectionCard title={t("progressTitle")} description={t("progressSubtitle")}>
          <VcnProvisioningTimeline
            stageIndex={view.prov.stageIndex}
            failed={view.failed}
            failedAtStage={view.failedAtStage}
            running={view.success}
            stageMs={vcn.provisioning?.stageMs}
          />
        </SectionCard>

        <SectionCard title={t("summaryTitle")}>
          <dl className="space-y-2 text-sm">
            <KeyValueRow label={t("summary.name")} value={vcn.displayName} />
            <KeyValueRow label={t("summary.technicalName")} value={vcn.name} />
            <KeyValueRow label={t("summary.id")} value={vcn.id} />
            <KeyValueRow
              label={t("summary.compartment")}
              value={getCompartmentLabel(vcn.compartmentId)}
            />
            <KeyValueRow label={t("summary.cidr")} value={formatVcnCidrDisplay(vcn)} />
          </dl>
        </SectionCard>
      </div>

      <ProvisioningFlowActionsBar
        mode={view.success ? "success" : view.failed ? "failed" : "provisioning"}
        statusHint={view.inProgress ? t("runningHint") : undefined}
        leaveHint={view.inProgress ? t("leavePageHint") : undefined}
        onRetry={view.failed ? retry : undefined}
        retryLabel={view.failed ? t("retry") : undefined}
        actions={
          view.success
            ? [
                {
                  href: `/infrastructure/network/${vcnId}`,
                  label: t("viewVcn"),
                  primary: true,
                  icon: <EyeIcon className="size-4" aria-hidden />,
                },
                {
                  href: "/infrastructure/network",
                  label: t("backToListing"),
                  icon: <ListIcon className="size-4" aria-hidden />,
                },
              ]
            : view.inProgress
              ? [
                  {
                    href: `/infrastructure/network/${vcnId}`,
                    label: t("viewDetailsEarly"),
                    icon: <EyeIcon className="size-4" aria-hidden />,
                    msAuto: true,
                  },
                ]
              : []
        }
      />
    </div>
  );
}