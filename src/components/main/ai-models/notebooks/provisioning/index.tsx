"use client";

import DashboardPageHero from "@/components/common/dashboard-page-hero";
import SectionCard from "@/components/common/section-card";
import ProvisioningFlowActionsBar from "@/components/common/provisioning/provisioning-flow-actions-bar";
import ProvisioningStatusHeroCard from "@/components/common/provisioning/provisioning-status-hero-card";
import ProvisioningSuccessDialog from "@/components/common/provisioning/provisioning-success-dialog";
import {
  appBrandOutlineButtonClass,
  appPrimaryButtonClass,
} from "@/components/common/app-button-classes";
import { Link } from "@/i18n/navigation";
import { EyeIcon, ListIcon } from "@/icons";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import AiPageLoading from "../../shared/ai-page-loading";
import { getProvisioningViewState } from "@/components/common/provisioning/get-provisioning-view-state";
import {
  isFastDemoPace,
  resolveProvisioningStageMs,
} from "@/lib/provisioning-demo-timing";
import { cn } from "@/utils";
import { useNotebookProvisioningSimulation } from "../hooks/use-provisioning-simulation";
import { useNotebooksStore } from "../hooks/use-notebooks-store";
import {
  displayNameFor,
  formatComputeSummary,
  formatEnvironmentName,
  formatNotebookRegion,
} from "../lib/format";
import { NOTEBOOK_PROVISIONING_STAGES } from "../mock/types";
import NotebookProvisioningTimeline from "../shared/provisioning-timeline";
import NotebookStatusBadge from "../shared/notebook-status-badge";

export default function NotebookProvisioningPage({ notebookId }: { notebookId: string }) {
  const t = useTranslations("aiModels.notebooks.provisioning");
  const tStages = useTranslations("aiModels.notebooks.provisioning.stages");
  const searchParams = useSearchParams();
  const { hydrated, getNotebook } = useNotebooksStore();
  const notebook = hydrated ? getNotebook(notebookId) : undefined;

  const [successDialogOpen, setSuccessDialogOpen] = useState(false);

  const stageMs =
    notebook?.provisioning?.stageMs ??
    (process.env.NODE_ENV === "development" && searchParams.get("demoSlow") === "1"
      ? resolveProvisioningStageMs("standard", NOTEBOOK_PROVISIONING_STAGES.length)
      : resolveProvisioningStageMs("standard", NOTEBOOK_PROVISIONING_STAGES.length));

  const { retry } = useNotebookProvisioningSimulation({ notebookId, stageMs });
  const view = notebook
    ? getProvisioningViewState({
        status: notebook.status,
        provisioning: notebook.provisioning,
        stageIds: NOTEBOOK_PROVISIONING_STAGES,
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
    return <AiPageLoading />;
  }

  if (!notebook || !view) {
    return (
      <div className="rounded-md border border-dashed border-gray-300 p-10 text-center dark:border-gray-700">
        <p className="text-sm text-gray-500 dark:text-gray-400">{t("missing")}</p>
        <Link href="/ai-models/notebooks" className={`${appPrimaryButtonClass} mt-4 inline-flex`}>
          {t("backToList")}
        </Link>
      </div>
    );
  }

  const statusForBadge = view.success ? "running" : notebook.status;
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
      : isFastDemoPace(notebook.provisioning?.demoPace)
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
    view.inProgress &&
    view.activeStageNumber != null &&
    activeStageId
      ? tStages("progressActiveStep", {
          current: view.activeStageNumber,
          total: view.stageCount,
          stageTitle: tStages(activeStageId as never),
        })
      : undefined;

  const dialogFooter = (
    <>
      <Link
        href={`/ai-models/notebooks/${notebook.id}`}
        className={cn(appPrimaryButtonClass, "w-full justify-center sm:w-auto")}
        onClick={() => setSuccessDialogOpen(false)}
      >
        <EyeIcon className="size-4" />
        {t("viewNotebook")}
      </Link>
      <Link
        href="/ai-models/notebooks"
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
          { label: t("crumbs.notebooks"), href: "/ai-models/notebooks" },
          { label: displayNameFor(notebook) },
        ]}
        title={heroTitle}
        subtitle={heroSubtitle}
        action={<NotebookStatusBadge status={statusForBadge} />}
      />

      {view.success ? (
        <ProvisioningSuccessDialog
          open={successDialogOpen}
          onOpenChange={setSuccessDialogOpen}
          title={t("successDialogTitle")}
          description={t("successDialogBody")}
          rows={[
            { label: t("meta.name"), value: displayNameFor(notebook) },
            { label: t("meta.environment"), value: formatEnvironmentName(notebook) },
            { label: t("meta.compute"), value: formatComputeSummary(notebook) },
            {
              label: t("statusLabel"),
              value: <NotebookStatusBadge status="running" />,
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
          resourceName={displayNameFor(notebook)}
          resourceMeta={`${formatEnvironmentName(notebook)} · ${formatComputeSummary(notebook)}`}
          badge={<NotebookStatusBadge status={statusForBadge} />}
          stepLine={stepLine}
        />

        <dl className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Meta label={t("meta.name")} value={displayNameFor(notebook)} />
          <Meta label={t("meta.environment")} value={formatEnvironmentName(notebook)} />
          <Meta label={t("meta.compute")} value={formatComputeSummary(notebook)} />
          <Meta label={t("meta.region")} value={formatNotebookRegion(notebook.regionId)} />
        </dl>

        <SectionCard title={t("progressTitle")} description={t("progressSubtitle")}>
          <NotebookProvisioningTimeline
            stageIndex={stageIndex}
            failed={failed}
            failedAtStage={view.failedAtStage}
            running={view.success}
            stageMs={notebook.provisioning?.stageMs}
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
                    href: `/ai-models/notebooks/${notebook.id}`,
                    label: t("viewNotebook"),
                    primary: true,
                    icon: <EyeIcon className="size-4" />,
                  },
                  {
                    href: "/ai-models/notebooks",
                    label: t("backToList"),
                    icon: <ListIcon className="size-4" />,
                    msAuto: true,
                  },
                ]
              : view.failed
                ? [
                    {
                      href: `/ai-models/notebooks/${notebook.id}`,
                      label: t("viewNotebook"),
                      icon: <EyeIcon className="size-4" />,
                    },
                    {
                      href: "/ai-models/notebooks",
                      label: t("backToList"),
                      primary: true,
                      icon: <ListIcon className="size-4" />,
                      msAuto: true,
                    },
                  ]
                : [
                    {
                      href: "/ai-models/notebooks",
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