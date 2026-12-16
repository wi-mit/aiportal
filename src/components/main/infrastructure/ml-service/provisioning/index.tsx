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
import SectionCard from "@/components/common/section-card";
import { getComputeShape } from "@/components/main/compute/catalog/compute-shapes";
import { getCompartmentLabel } from "@/components/main/compute/lib/compartments";
import { Link } from "@/i18n/navigation";
import { EyeIcon, ListIcon } from "@/icons";
import {
  isFastDemoPace,
  resolveProvisioningStageMs,
} from "@/lib/provisioning-demo-timing";
import { cn } from "@/utils";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import {
  getMlEnvironmentFrameworkLabel,
  getNotebookEnvironment,
} from "../lib/catalog-adapters";
import { useMlJobProvisioningSimulation } from "../hooks/use-ml-job-provisioning-simulation";
import { useMlJobsStore } from "../hooks/use-ml-jobs-store";
import { ML_JOB_PROVISIONING_STAGES } from "../mock/types";
import MlJobStatusBadge from "../shared/ml-job-status-badge";
import MlJobProvisioningTimeline from "../shared/provisioning-timeline";

export default function MlJobProvisioningPage({ jobId }: { jobId: string }) {
  const t = useTranslations("mlService.provisioning");
  const tStages = useTranslations("mlService.provisioning.stages");
  const searchParams = useSearchParams();
  const { hydrated, getJob } = useMlJobsStore();
  const job = hydrated ? getJob(jobId) : undefined;

  const [successDialogOpen, setSuccessDialogOpen] = useState(false);

  const stageMs =
    job?.provisioning?.stageMs ??
    (process.env.NODE_ENV === "development" && searchParams.get("demoSlow") === "1"
      ? resolveProvisioningStageMs("standard", ML_JOB_PROVISIONING_STAGES.length)
      : resolveProvisioningStageMs("standard", ML_JOB_PROVISIONING_STAGES.length));

  const { retry } = useMlJobProvisioningSimulation({ jobId, stageMs });

  const view = job
    ? getProvisioningViewState({
        status: job.status,
        provisioning: job.provisioning,
        stageIds: ML_JOB_PROVISIONING_STAGES,
        terminalStatus: "completed",
        failedStatus: "failed",
        inProgressStatus: "preparing",
      })
    : null;

  useEffect(() => {
    if (view?.success) {
      setSuccessDialogOpen(true);
    }
  }, [view?.success]);

  if (!hydrated) {
    return (
      <ValidationShell>
        <p className="text-muted-foreground-sm text-sm">{t("loading")}</p>
      </ValidationShell>
    );
  }

  if (!job || !view) {
    return (
      <ValidationShell>
        <p className="text-muted-foreground-sm text-sm">{t("missing")}</p>
        <Link href="/infrastructure/ml-service" className={`${appPrimaryButtonClass} mt-4 inline-flex`}>
          {t("backToList")}
        </Link>
      </ValidationShell>
    );
  }

  const shape = getComputeShape(job.config.shapeId);
  const env = getNotebookEnvironment(job.config.environmentId);
  const framework = env ? getMlEnvironmentFrameworkLabel(env) : "—";
  const compartment = getCompartmentLabel(job.compartmentId);
  const jobLabel = job.displayName?.trim() || job.name;

  const statusForBadge = view.success ? "completed" : job.status;
  const stageIndex = view.prov.stageIndex;
  const failed = view.failed;

  const heroTitle = view.success
    ? t("successTitle")
    : view.failed
      ? t("failureTitle")
      : t("settingUpTitle");
  const heroSubtitle = view.success
    ? t("successSubtitle")
    : view.failed
      ? t("failureSubtitle")
      : isFastDemoPace(job.provisioning?.demoPace)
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
        href={`/infrastructure/ml-service/${job.id}`}
        className={cn(appPrimaryButtonClass, "w-full justify-center sm:w-auto")}
        onClick={() => setSuccessDialogOpen(false)}
      >
        <EyeIcon className="size-4" />
        {t("viewJob")}
      </Link>
      <Link
        href="/infrastructure/ml-service"
        className={cn(appBrandOutlineButtonClass, "w-full justify-center sm:w-auto")}
        onClick={() => setSuccessDialogOpen(false)}
      >
        <ListIcon className="size-4" />
        {t("backToList")}
      </Link>
    </>
  );

  return (
    <div className="pb-8">
      <DashboardPageHero
        breadcrumbLabel={t("breadcrumbLabel")}
        crumbs={[
          { label: t("crumbs.home"), href: "/" },
          { label: t("crumbs.mlService"), href: "/infrastructure/ml-service" },
          { label: jobLabel },
        ]}
        title={heroTitle}
        subtitle={heroSubtitle}
        action={<MlJobStatusBadge status={statusForBadge} />}
      />

      {view.success ? (
        <ProvisioningSuccessDialog
          open={successDialogOpen}
          onOpenChange={setSuccessDialogOpen}
          title={t("successDialogTitle")}
          description={t("successDialogBody")}
          rows={[
            { label: t("meta.name"), value: jobLabel },
            { label: t("meta.framework"), value: framework },
            { label: t("meta.shape"), value: shape?.displayName ?? job.config.shapeId },
            {
              label: t("statusLabel"),
              value: <MlJobStatusBadge status="completed" />,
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
          resourceName={jobLabel}
          resourceMeta={`${compartment} · ${framework}`}
          badge={<MlJobStatusBadge status={statusForBadge} />}
          stepLine={stepLine}
        />

        <dl className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Meta label={t("meta.name")} value={jobLabel} />
          <Meta label={t("meta.compartment")} value={compartment} />
          <Meta label={t("meta.framework")} value={framework} />
          <Meta label={t("meta.shape")} value={shape?.displayName ?? job.config.shapeId} />
        </dl>

        <SectionCard title={t("progressTitle")} description={t("progressSubtitle")}>
          <MlJobProvisioningTimeline
            stageIndex={stageIndex}
            failed={failed}
            failedAtStage={view.failedAtStage}
            running={view.success}
            stageMs={job.provisioning?.stageMs}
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
                    href: `/infrastructure/ml-service/${job.id}`,
                    label: t("viewJob"),
                    primary: true,
                    icon: <EyeIcon className="size-4" />,
                  },
                  {
                    href: "/infrastructure/ml-service",
                    label: t("backToList"),
                    icon: <ListIcon className="size-4" />,
                    msAuto: true,
                  },
                ]
              : view.failed
                ? [
                    {
                      href: `/infrastructure/ml-service/${job.id}`,
                      label: t("viewJob"),
                      icon: <EyeIcon className="size-4" />,
                    },
                    {
                      href: "/infrastructure/ml-service",
                      label: t("backToList"),
                      primary: true,
                      icon: <ListIcon className="size-4" />,
                      msAuto: true,
                    },
                  ]
                : [
                    {
                      href: "/infrastructure/ml-service",
                      label: t("backToList"),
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