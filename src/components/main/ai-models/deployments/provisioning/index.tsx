"use client";

import DashboardPageHero from "@/components/common/dashboard-page-hero";
import SectionCard from "@/components/common/section-card";
import ProvisioningFlowActionsBar from "@/components/common/provisioning/provisioning-flow-actions-bar";
import ProvisioningStatusHeroCard from "@/components/common/provisioning/provisioning-status-hero-card";
import ProvisioningSuccessDialog from "@/components/common/provisioning/provisioning-success-dialog";
import DeploymentProvisioningTimeline from "../shared/deployment-provisioning-timeline";
import { Link } from "@/i18n/navigation";
import { cn } from "@/utils";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { getModelById } from "../../mock/catalog";
import { getComputePlan, getRegion } from "../mock/compute-plans";
import { useAiDeploymentsStore } from "../hooks/use-ai-deployments-store";
import { useDeploymentProvisioning } from "../hooks/use-deployment-provisioning";
import DeploymentStatusBadge from "../shared/deployment-status-badge";
import AiPageLoading from "../../shared/ai-page-loading";
import {
  appBrandOutlineButtonClass,
  appPrimaryButtonClass,
} from "@/components/common/app-button-classes";
import { getProvisioningViewState } from "@/components/common/provisioning/get-provisioning-view-state";
import {
  isFastDemoPace,
  resolveProvisioningStageMs,
} from "@/lib/provisioning-demo-timing";
import { DEPLOYMENT_PROVISIONING_STAGES } from "../mock/types";
import { EyeIcon, ListIcon, PlayIcon } from "@/icons";

export default function DeploymentProvisioningPage({
  deploymentId,
}: {
  deploymentId: string;
}) {
  const t = useTranslations("aiModels.deployments.provisioning");
  const tStages = useTranslations("aiModels.deployments.provisioning.stages");
  const searchParams = useSearchParams();
  const { getDeployment, hydrated } = useAiDeploymentsStore();
  const deployment = hydrated ? getDeployment(deploymentId) : undefined;

  const [successDialogOpen, setSuccessDialogOpen] = useState(false);

  const demoFailure =
    process.env.NODE_ENV === "development" && searchParams.get("demoFailure") === "1";

  const stageMs =
    deployment?.provisioning?.stageMs ??
    (process.env.NODE_ENV === "development" && searchParams.get("demoSlow") === "1"
      ? resolveProvisioningStageMs("standard", DEPLOYMENT_PROVISIONING_STAGES.length)
      : resolveProvisioningStageMs("standard", DEPLOYMENT_PROVISIONING_STAGES.length));

  const { retry } = useDeploymentProvisioning({ deploymentId, demoFailure, stageMs });
  const view = deployment
    ? getProvisioningViewState({
        status: deployment.status,
        provisioning: deployment.provisioning,
        stageIds: DEPLOYMENT_PROVISIONING_STAGES,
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

  if (!deployment || !view) {
    return (
      <div className="rounded-md border border-dashed border-gray-300 p-10 text-center dark:border-gray-700">
        <p className="text-sm text-gray-600 dark:text-gray-300">{t("notFound")}</p>
        <Link href="/ai-models/deployments" className={cn(appPrimaryButtonClass, "mt-4 inline-flex")}>
          {t("backToList")}
        </Link>
      </div>
    );
  }

  const model = getModelById(deployment.modelId);
  const plan = getComputePlan(deployment.computePlanId);
  const region = getRegion(deployment.regionId);

  const heroTitle = view.success
    ? t("successTitle")
    : view.failed
      ? t("failureTitle")
      : t("settingUpTitle");
  const heroSubtitle = view.success
    ? t("successSubtitle")
    : view.failed
      ? t("failureSubtitle")
      : isFastDemoPace(deployment.provisioning?.demoPace)
        ? `${t("settingUpDescription")} ${t("fastProvisioningActive")}`
        : t("settingUpDescription");

  const heroMode = view.success ? "success" : view.failed ? "failed" : "provisioning";
  const activeStageId = view.activeStageId;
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

  const resourceMeta = [model?.name, region?.label, plan?.name].filter(Boolean).join(" · ");

  const dialogFooter = (
    <>
      <Link
        href={`/ai-models/deployments/${deploymentId}`}
        className={cn(appPrimaryButtonClass, "w-full justify-center sm:w-auto")}
        onClick={() => setSuccessDialogOpen(false)}
      >
        <EyeIcon className="size-4" />
        {t("viewDeployment")}
      </Link>
      <Link
        href={`/ai-models/playground?model=${deployment.modelId}&deployment=${deploymentId}`}
        className={cn(appBrandOutlineButtonClass, "w-full justify-center sm:w-auto")}
        onClick={() => setSuccessDialogOpen(false)}
      >
        <PlayIcon className="size-4" />
        {t("openPlayground")}
      </Link>
      <Link
        href="/ai-models/deployments"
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
          { label: t("crumbs.deployments"), href: "/ai-models/deployments" },
          { label: deployment.name },
        ]}
        title={heroTitle}
        subtitle={heroSubtitle}
        action={<DeploymentStatusBadge status={deployment.status} />}
      />

      {view.success ? (
        <ProvisioningSuccessDialog
          open={successDialogOpen}
          onOpenChange={setSuccessDialogOpen}
          title={t("successDialogTitle")}
          description={t("successDialogBody")}
          rows={[
            { label: t("model"), value: model?.name ?? "—" },
            { label: t("region"), value: region?.label ?? "—" },
            { label: t("plan"), value: plan?.name ?? "—" },
            {
              label: t("statusLabel"),
              value: <DeploymentStatusBadge status="running" />,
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
          resourceName={deployment.displayName ?? deployment.name}
          resourceMeta={resourceMeta}
          badge={<DeploymentStatusBadge status={deployment.status} />}
          stepLine={stepLine}
        />

        <dl className="grid gap-2 text-sm sm:grid-cols-2 lg:grid-cols-4">
          <Meta label={t("deploymentId")} value={deploymentId} mono />
          <Meta label={t("model")} value={model?.name ?? "—"} />
          <Meta label={t("region")} value={region?.label ?? "—"} />
          <Meta label={t("plan")} value={plan?.name ?? "—"} />
        </dl>

        <SectionCard title={t("progressTitle")} description={t("progressSubtitle")}>
          <DeploymentProvisioningTimeline
            stageIndex={view.prov.stageIndex}
            failed={view.failed}
            failedAtStage={view.failedAtStage}
            running={view.success}
            stageMs={deployment.provisioning?.stageMs}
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
                    href: `/ai-models/deployments/${deploymentId}`,
                    label: t("viewDeployment"),
                    primary: true,
                    icon: <EyeIcon className="size-4" />,
                  },
                  {
                    href: `/ai-models/playground?model=${deployment.modelId}&deployment=${deploymentId}`,
                    label: t("openPlayground"),
                    icon: <PlayIcon className="size-4" />,
                  },
                  {
                    href: "/ai-models/deployments",
                    label: t("backToList"),
                    icon: <ListIcon className="size-4" />,
                    msAuto: true,
                  },
                ]
              : view.failed
                ? [
                    {
                      href: `/ai-models/deployments/${deploymentId}`,
                      label: t("viewDeployment"),
                      icon: <EyeIcon className="size-4" />,
                    },
                    {
                      href: "/ai-models/deployments",
                      label: t("backToList"),
                      primary: true,
                      icon: <ListIcon className="size-4" />,
                      msAuto: true,
                    },
                  ]
                : [
                    {
                      href: "/ai-models/deployments",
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

function Meta({
  label,
  value,
  mono,
}: {
  label: string;
  value: string;
  mono?: boolean;
}) {
  return (
    <div className="rounded-md border border-gray-200 bg-white px-4 py-3 dark:border-gray-800 dark:bg-white/3">
      <dt className="text-xs text-muted-foreground-xs">{label}</dt>
      <dd
        className={cn(
          "mt-1 text-sm font-medium text-gray-900 dark:text-white/90",
          mono && "font-mono text-xs",
        )}
      >
        {value}
      </dd>
    </div>
  );
}