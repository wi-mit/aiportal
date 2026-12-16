"use client";

import ProvisioningStatusHeroCard from "@/components/common/provisioning/provisioning-status-hero-card";
import ProvisioningTimeline from "@/components/common/provisioning/provisioning-timeline";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { SERVICE_RESTART_STAGE_IDS, SERVICE_RESTART_STAGE_MS } from "@/lib/service-restart-stages";
import { useTranslations } from "next-intl";

interface ServiceRestartProgressDialogProps {
  open: boolean;
  resourceName: string;
  resourceMeta?: string;
  stageIndex: number;
  running: boolean;
}

export default function ServiceRestartProgressDialog({
  open,
  resourceName,
  resourceMeta,
  stageIndex,
  running,
}: ServiceRestartProgressDialogProps) {
  const t = useTranslations("common.serviceRestart.progress");

  const stepLine =
    stageIndex < SERVICE_RESTART_STAGE_IDS.length
      ? t("stepOf", {
          current: stageIndex + 1,
          total: SERVICE_RESTART_STAGE_IDS.length,
        })
      : undefined;

  return (
    <Dialog open={open} onOpenChange={() => undefined}>
      <DialogContent className="gap-4 sm:max-w-lg" showCloseButton={false}>
        <DialogHeader className="sr-only">
          <DialogTitle>{t("dialogTitle")}</DialogTitle>
          <DialogDescription>{t("dialogDescription")}</DialogDescription>
        </DialogHeader>

        <ProvisioningStatusHeroCard
          mode="provisioning"
          heading={t("heroTitle")}
          body={t("heroBody")}
          resourceName={resourceName}
          resourceMeta={resourceMeta}
          stepLine={stepLine}
        />

        <div className="custom-scrollbar max-h-[min(70dvh,28rem)] overflow-y-auto pe-1">
          <ProvisioningTimeline
            stageIds={SERVICE_RESTART_STAGE_IDS}
            stagesNamespace="common.serviceRestart.progress.stages"
            stageStatusNamespace="common.serviceRestart.progress.stageStatus"
            stageIndex={stageIndex}
            failed={false}
            running={!running}
            variant="compact"
            showProgressHeader
            stageMs={SERVICE_RESTART_STAGE_MS}
          />
        </div>
      </DialogContent>
    </Dialog>
  );
}