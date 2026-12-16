"use client";

import DashboardPageHero from "@/components/common/dashboard-page-hero";
import SectionCard from "@/components/common/section-card";
import ProvisioningFlowActionsBar from "@/components/common/provisioning/provisioning-flow-actions-bar";
import ProvisioningStatusHeroCard from "@/components/common/provisioning/provisioning-status-hero-card";
import { getProvisioningViewState } from "@/components/common/provisioning/get-provisioning-view-state";
import { Link } from "@/i18n/navigation";
import {
  appPrimaryButtonClass,
} from "@/components/common/app-button-classes";
import { EyeIcon, ListIcon } from "@/icons";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { getCompartmentLabel } from "@/components/main/compute/lib/compartments";
import {
  isFastDemoPace,
  resolveProvisioningStageMs,
} from "@/lib/provisioning-demo-timing";
import { useFileSystemStore } from "../hooks/use-file-system-store";
import { useFileSystemProvisioningSimulation } from "../hooks/use-file-system-provisioning-simulation";
import { FILE_SYSTEM_PROVISIONING_STAGES } from "../mock/types";
import type { FileSystemProvisioningStageId } from "../mock/types";
import FileSystemProvisioningTimeline from "../shared/provisioning-timeline";
import FileSystemStatusBadge from "../shared/status-badge";
import KeyValueRow from "@/components/common/key-value-row";

export default function FileSystemProvisioning({ fileSystemId }: { fileSystemId: string }) {
  const t = useTranslations("fileSystems.provisioning");
  const tStages = useTranslations("fileSystems.provisioning.stages");
  const { hydrated, getFileSystem } = useFileSystemStore();
  const record = hydrated ? getFileSystem(fileSystemId) : undefined;

  const stageMs =
    record?.provisioning?.stageMs ??
    resolveProvisioningStageMs("standard", FILE_SYSTEM_PROVISIONING_STAGES.length);

  const { retry } = useFileSystemProvisioningSimulation({
    fileSystemId,
    stageMs,
  });

  const view =
    record && record.provisioning
      ? getProvisioningViewState({
          status:
            record.lifecycleStatus === "ACTIVE"
              ? "running"
              : record.lifecycleStatus === "FAILED"
                ? "failed"
                : "provisioning",
          provisioning: record.provisioning,
          stageIds: FILE_SYSTEM_PROVISIONING_STAGES,
          terminalStatus: "running",
          failedStatus: "failed",
          inProgressStatus: "provisioning",
        })
      : null;

  const [successDialogDismissed, setSuccessDialogDismissed] = useState(false);
  const showSuccessUi = view?.success && !successDialogDismissed;

  useEffect(() => {
    if (view?.success) {
      setSuccessDialogDismissed(false);
    }
  }, [view?.success]);

  if (!hydrated) {
    return (
      <div className="p-8 text-center text-sm text-muted-foreground-sm">{t("loading")}</div>
    );
  }

  if (!record || !view) {
    return (
      <div className="space-y-4 p-8 text-center">
        <p className="text-sm text-muted-foreground-sm">{t("notFound")}</p>
        <Link href="/storage/file-systems" className={appPrimaryButtonClass}>
          {t("backToListing")}
        </Link>
      </div>
    );
  }

  const activeStageId = view.activeStageId as FileSystemProvisioningStageId | undefined;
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
      : isFastDemoPace(record.provisioning?.demoPace)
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
      <DashboardPageHero
        breadcrumbLabel={t("title")}
        title={pageTitle}
        subtitle={heroSubtitle}
        crumbs={[
          { label: t("crumbs.home"), href: "/" },
          { label: t("storageCrumb"), href: "/storage/file-systems" },
          { label: record.name },
        ]}
        action={<FileSystemStatusBadge status={record.lifecycleStatus} />}
      />

      <ProvisioningStatusHeroCard
        mode={heroMode}
        heading={heroHeading}
        body={heroBody}
        resourceName={record.name}
        resourceMeta={getCompartmentLabel(record.compartmentId)}
        badge={<FileSystemStatusBadge status={record.lifecycleStatus} />}
        stepLine={stepLine}
      />

      <div className="grid min-w-0 gap-6 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
        <SectionCard title={t("progressTitle")} description={t("progressSubtitle")}>
          <FileSystemProvisioningTimeline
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
            <KeyValueRow
              label={t("summary.compartment")}
              value={getCompartmentLabel(record.compartmentId)}
            />
            <KeyValueRow label={t("summary.region")} value={t("summary.regionValue")} />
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
          view.success || showSuccessUi
            ? [
                {
                  href: `/storage/file-systems/${fileSystemId}`,
                  label: t("viewFileSystem"),
                  primary: true,
                  icon: <EyeIcon className="size-4" />,
                },
                {
                  href: "/storage/file-systems",
                  label: t("backToListing"),
                  icon: <ListIcon className="size-4" />,
                },
              ]
            : view.inProgress
              ? [
                  {
                    href: `/storage/file-systems/${fileSystemId}`,
                    label: t("viewDetailsEarly"),
                    icon: <EyeIcon className="size-4" />,
                    msAuto: true,
                  },
                ]
              : []
        }
      />
    </div>
  );
}