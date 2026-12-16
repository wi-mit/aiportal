"use client";

import {
  appBrandOutlineButtonClass,
  appPrimaryButtonClass,
} from "@/components/common/app-button-classes";
import DashboardPageHero from "@/components/common/dashboard-page-hero";
import { getProvisioningViewState } from "@/components/common/provisioning/get-provisioning-view-state";
import ProvisioningFlowActionsBar from "@/components/common/provisioning/provisioning-flow-actions-bar";
import ProvisioningStatusHeroCard from "@/components/common/provisioning/provisioning-status-hero-card";
import ProvisioningSuccessDialog from "@/components/common/provisioning/provisioning-success-dialog";
import ProvisioningTimeline from "@/components/common/provisioning/provisioning-timeline";
import SectionCard from "@/components/common/section-card";
import { getCompartmentLabel } from "@/components/main/compute/lib/compartments";
import { Link } from "@/i18n/navigation";
import { ListIcon } from "@/icons";
import { isFastDemoPace } from "@/lib/provisioning-demo-timing";
import { cn } from "@/utils";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { useEffect, useMemo, useState } from "react";
import { useManagedAiScanProvisioning } from "./hooks/use-managed-ai-scan-provisioning";
import {
  readPendingScan,
  repositoryLabelFromUrl,
} from "./scan-pending-storage";
import ScanStatusBadge from "./scan-status-badge";
import { MANAGED_AI_SCAN_STAGE_IDS } from "./scan-stage-ids";

export default function ManagedAiScanProvisioningPage() {
  const tScan = useTranslations("aiModels.managedAi.scan");
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session") ?? "";

  const pending = useMemo(
    () => (sessionId ? readPendingScan(sessionId) : null),
    [sessionId],
  );

  if (!sessionId || !pending) {
    return <ManagedAiScanProvisioningMissing />;
  }

  return <ManagedAiScanProvisioningContent sessionId={sessionId} pending={pending} />;
}

function ManagedAiScanProvisioningMissing() {
  const t = useTranslations("aiModels.managedAi.scan.provisioning");
  const tScan = useTranslations("aiModels.managedAi.scan");

  return (
    <div className="pb-8">
      <ValidationShell>
        <p className="text-muted-foreground-sm text-sm">{t("missing")}</p>
        <Link
          href="/ai-models/managed-ai/scan"
          className={`${appPrimaryButtonClass} mt-4 inline-flex`}
        >
          {tScan("crumbs.scan")}
        </Link>
      </ValidationShell>
    </div>
  );
}

function ManagedAiScanProvisioningContent({
  sessionId,
  pending,
}: {
  sessionId: string;
  pending: NonNullable<ReturnType<typeof readPendingScan>>;
}) {
  const t = useTranslations("aiModels.managedAi.scan.provisioning");
  const tScan = useTranslations("aiModels.managedAi.scan");
  const tManaged = useTranslations("aiModels.managedAi");
  const tSidebar = useTranslations("sidebar.items");
  const tStages = useTranslations("aiModels.managedAi.scan.stages");

  const [successDialogOpen, setSuccessDialogOpen] = useState(false);

  const { state, retry } = useManagedAiScanProvisioning({ sessionKey: sessionId, pending });

  const view = getProvisioningViewState({
        status: state.status === "completed" ? "completed" : state.status,
        provisioning: state.provisioning,
        stageIds: MANAGED_AI_SCAN_STAGE_IDS,
        terminalStatus: "completed",
        failedStatus: "failed",
        inProgressStatus: "provisioning",
      });

  useEffect(() => {
    if (view.success) {
      setSuccessDialogOpen(true);
    }
  }, [view.success]);

  const repoLabel =
    state.result?.repositoryName ?? repositoryLabelFromUrl(pending.repositoryUrl);
  const compartment = getCompartmentLabel(pending.compartmentId);
  const branchDisplay = pending.branch.trim() || "main";
  const statusForBadge =
    state.status === "completed"
      ? "completed"
      : state.status === "failed"
        ? "failed"
        : "provisioning";

  const heroTitle = view.success
    ? t("successTitle")
    : view.failed
      ? t("failureTitle")
      : t("settingUpTitle");
  const heroSubtitle = view.success
    ? t("successSubtitle")
    : view.failed
      ? t("failureSubtitle")
      : isFastDemoPace(state.provisioning.demoPace)
        ? `${t("settingUpDescription")} ${t("fastProvisioningActive")}`
        : t("settingUpDescription");

  const heroMode = view.success ? "success" : view.failed ? "failed" : "provisioning";
  const heroHeading =
    heroMode === "success"
      ? t("hero.successHeading")
      : heroMode === "failed"
        ? t("hero.failureHeading")
        : t("hero.provisioningHeading");
  const activeStageId = view.activeStageId;
  const heroBody =
    heroMode === "success"
      ? t("hero.successBody")
      : heroMode === "failed"
        ? t("hero.failureBody")
        : activeStageId && tStages.has(`descriptions.${activeStageId}`)
          ? tStages(`descriptions.${activeStageId}` as never)
          : t("hero.provisioningBody");

  const stepLine =
    view.inProgress && view.activeStageNumber != null && activeStageId
      ? tStages("progressActiveStep", {
          current: view.activeStageNumber,
          total: view.stageCount,
          stageTitle: tStages(activeStageId as never),
        })
      : undefined;

  const dialogFooter = (
    <>
      <Link
        href="/ai-models/managed-ai?tab=workloads"
        className={cn(appPrimaryButtonClass, "w-full justify-center sm:w-auto")}
        onClick={() => setSuccessDialogOpen(false)}
      >
        {tScan("result.viewWorkloads")}
      </Link>
      <Link
        href="/ai-models/managed-ai/scan"
        className={cn(appBrandOutlineButtonClass, "w-full justify-center sm:w-auto")}
        onClick={() => setSuccessDialogOpen(false)}
      >
        {tScan("result.scanAgain")}
      </Link>
    </>
  );

  return (
    <div className="pb-8">
      <DashboardPageHero
        breadcrumbLabel={t("breadcrumbLabel")}
        crumbs={[
          { label: tManaged("crumbs.home"), href: "/" },
          { label: tSidebar("managedAi"), href: "/ai-models/managed-ai" },
          { label: tScan("crumbs.scan"), href: "/ai-models/managed-ai/scan" },
          { label: t("breadcrumbLabel") },
        ]}
        title={heroTitle}
        subtitle={heroSubtitle}
        action={<ScanStatusBadge status={statusForBadge} />}
      />

      {view.success && state.result ? (
        <ProvisioningSuccessDialog
          open={successDialogOpen}
          onOpenChange={setSuccessDialogOpen}
          title={t("successDialogTitle")}
          description={t("successDialogBody")}
          rows={[
            { label: t("meta.repository"), value: state.result.repositoryName },
            { label: t("meta.branch"), value: state.result.branch },
            { label: t("meta.workloads"), value: String(state.result.workloadCount) },
            {
              label: t("statusLabel"),
              value: <ScanStatusBadge status="completed" />,
            },
          ]}
          footer={dialogFooter}
        />
      ) : null}

      <div className="space-y-6">
        <ProvisioningStatusHeroCard
          mode={heroMode}
          heading={heroHeading}
          body={heroBody}
          resourceName={repoLabel}
          resourceMeta={`${compartment} · ${branchDisplay}`}
          badge={<ScanStatusBadge status={statusForBadge} />}
          stepLine={stepLine}
        />

        <dl className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Meta label={t("meta.repository")} value={repoLabel} />
          <Meta label={t("meta.branch")} value={branchDisplay} />
          <Meta label={t("meta.compartment")} value={compartment} />
          <Meta
            label={t("meta.workloads")}
            value={
              state.result
                ? String(state.result.workloadCount)
                : view.success
                  ? "—"
                  : t("pendingCount")
            }
          />
        </dl>

        <SectionCard title={tScan("progressTitle")} description={tScan("progressDesc")}>
          <ProvisioningTimeline
            stageIds={MANAGED_AI_SCAN_STAGE_IDS}
            stagesNamespace="aiModels.managedAi.scan.stages"
            stageIndex={view.prov.stageIndex}
            failed={view.failed}
            failedAtStage={view.failedAtStage}
            running={view.success}
            stageMs={state.provisioning.stageMs}
          />
        </SectionCard>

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
                    href: "/ai-models/managed-ai?tab=workloads",
                    label: tScan("result.viewWorkloads"),
                    primary: true,
                  },
                  {
                    href: "/ai-models/managed-ai/scan",
                    label: tScan("result.scanAgain"),
                    icon: <ListIcon className="size-4" />,
                    msAuto: true,
                  },
                ]
              : view.failed
                ? [
                    {
                      href: "/ai-models/managed-ai/scan",
                      label: tScan("result.scanAgain"),
                      primary: true,
                    },
                    {
                      href: "/ai-models/managed-ai",
                      label: tScan("backToHub"),
                      icon: <ListIcon className="size-4" />,
                      msAuto: true,
                    },
                  ]
                : [
                    {
                      href: "/ai-models/managed-ai",
                      label: tScan("backToHub"),
                      primary: true,
                      icon: <ListIcon className="size-4" />,
                    },
                  ]
          }
        />
      </div>
    </div>
  );
}

function Meta({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md border border-gray-200 bg-white px-4 py-3 dark:border-gray-800 dark:bg-white/3">
      <dt className="text-xs text-muted-foreground-xs">{label}</dt>
      <dd className="mt-1 text-sm font-medium text-gray-900 dark:text-white/90">{value}</dd>
    </div>
  );
}

function ValidationShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="rounded-md border border-dashed border-gray-300 p-10 text-center dark:border-gray-700">
      {children}
    </div>
  );
}