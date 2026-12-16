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
import { HARNESS_CATALOG } from "@/components/main/paas-journeys/mock/harness-catalog";
import {
  isFastDemoPace,
  resolveProvisioningStageMs,
} from "@/lib/provisioning-demo-timing";
import { useHarnessDeploymentsStore } from "../hooks/use-harness-deployments-store";
import { useHarnessProvisioningSimulation } from "../hooks/use-harness-provisioning-simulation";
import { HARNESS_PROVISIONING_STAGES } from "../mock/types";
import type { HarnessProvisioningStageId } from "../mock/types";
import HarnessProvisioningSuccessDialog from "./harness-provisioning-success-dialog";
import HarnessProvisioningTimeline from "../shared/harness-provisioning-timeline";
import HarnessStatusBadge from "../shared/harness-status-badge";

export default function HarnessProvisioning({ deploymentId }: { deploymentId: string }) {
  const t = useTranslations("aiModels.modelServing.harness.provisioning");
  const tList = useTranslations("aiModels.modelServing.harness.listing");
  const tHarness = useTranslations("aiModels.modelServing.harness.types");
  const tCommon = useTranslations("common");
  const tPage = useTranslations("aiModels.comingSoon.modelServing");
  const { hydrated, getDeployment } = useHarnessDeploymentsStore();
  const record = hydrated ? getDeployment(deploymentId) : undefined;

  const stageMs =
    record?.provisioning?.stageMs ??
    resolveProvisioningStageMs("standard", HARNESS_PROVISIONING_STAGES.length);

  const { retry } = useHarnessProvisioningSimulation({ deploymentId, stageMs });
  const [successDialogOpen, setSuccessDialogOpen] = useState(false);

  const view =
    record && record.provisioning
      ? getProvisioningViewState({
          status: record.status,
          provisioning: record.provisioning,
          stageIds: HARNESS_PROVISIONING_STAGES,
          terminalStatus: "running",
          failedStatus: "failed",
          inProgressStatus: "provisioning",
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

  if (!record || !record.provisioning) {
    return (
      <div className="space-y-4 p-8 text-center">
        <p className="text-sm text-muted-foreground-sm">{t("notFound")}</p>
        <Link href="/ai-models/agentic-harness" className={appPrimaryButtonClass}>
          {t("backToListing")}
        </Link>
      </div>
    );
  }

  if (!view) {
    return (
      <div className="space-y-4 p-8 text-center">
        <p className="text-sm text-muted-foreground-sm">{t("notFound")}</p>
        <Link href="/ai-models/agentic-harness" className={appPrimaryButtonClass}>
          {t("backToListing")}
        </Link>
      </div>
    );
  }

  if (
    record.status === "queued" ||
    record.status === "scheduled" ||
    record.status === "stopped"
  ) {
    return (
      <div className="space-y-4 p-8 text-center">
        <p className="text-sm text-muted-foreground-sm">{t("notProvisionable")}</p>
        <Link href={`/ai-models/agentic-harness/${deploymentId}`} className={appPrimaryButtonClass}>
          {t("viewDeployment")}
        </Link>
      </div>
    );
  }

  const harness = HARNESS_CATALOG.find((h) => h.id === record.harnessId);
  const harnessLabel = harness ? tHarness(harness.nameKey) : record.harnessId;
  const activeStageId = view.activeStageId as HarnessProvisioningStageId | undefined;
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
        : activeStageId && t.has(`stages.descriptions.${activeStageId}`)
          ? t(`stages.descriptions.${activeStageId}` as never)
          : t("hero.provisioningBody");

  const heroSubtitle =
    view.success || view.failed
      ? undefined
      : isFastDemoPace(record.provisioning?.demoPace)
        ? `${t("settingUpDescription")} ${t("fastProvisioningActive")}`
        : t("settingUpDescription");

  const stepLine =
    view.inProgress && view.activeStageNumber != null && activeStageId
      ? t("stages.progressActiveStep", {
          current: view.activeStageNumber,
          total: view.stageCount,
          stageTitle: t(`stages.${activeStageId}` as never),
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
        <HarnessProvisioningSuccessDialog
          open={successDialogOpen}
          onOpenChange={setSuccessDialogOpen}
          record={record}
          deploymentId={deploymentId}
        />
      ) : null}
      <DashboardPageHero
        breadcrumbLabel={t("title")}
        title={pageTitle}
        subtitle={heroSubtitle}
        crumbs={[
          { label: tCommon("home"), href: "/" },
          { label: tPage("pageTitle"), href: "/ai-models/agentic-harness" },
          { label: record.name },
        ]}
        action={<HarnessStatusBadge status={record.status} />}
      />

      <ProvisioningStatusHeroCard
        mode={heroMode}
        heading={heroHeading}
        body={heroBody}
        resourceName={record.name}
        resourceMeta={record.compartmentLabel}
        badge={<HarnessStatusBadge status={record.status} />}
        stepLine={stepLine}
      />

      <div className="grid min-w-0 gap-6 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
        <SectionCard title={t("progressTitle")} description={t("progressSubtitle")}>
          <HarnessProvisioningTimeline
            stageIndex={view.prov.stageIndex}
            failed={view.failed}
            failedAtStage={view.failedAtStage}
            running={view.success}
            stageMs={record.provisioning?.stageMs}
          />
        </SectionCard>

        <SectionCard title={t("summaryTitle")}>
          <dl className="space-y-2 text-sm">
            <KeyValueRow label={t("summary.name")} value={record.name} />
            <KeyValueRow label={t("summary.id")} value={record.id} />
            <KeyValueRow label={t("summary.harness")} value={harnessLabel} />
            <KeyValueRow label={t("summary.compartment")} value={record.compartmentLabel} />
            <KeyValueRow label={t("summary.endpoint")} value={record.endpointUrl} />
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
                  href: `/ai-models/agentic-harness/${deploymentId}`,
                  label: t("viewDeployment"),
                  primary: true,
                  icon: <EyeIcon className="size-4" aria-hidden />,
                },
                {
                  href: "/ai-models/agentic-harness",
                  label: t("backToListing"),
                  icon: <ListIcon className="size-4" aria-hidden />,
                },
              ]
            : view.inProgress
              ? [
                  {
                    href: `/ai-models/agentic-harness/${deploymentId}`,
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