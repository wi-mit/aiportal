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
import { useTranslations } from "next-intl";
import { ML_JOB_CREATE_STAGE_IDS } from "../lib/create-job-stages";

interface MlJobCreateProgressDialogProps {
  open: boolean;
  jobName: string;
  workspace: string;
  frameworkLabel: string;
  stageIndex: number;
  running: boolean;
}

export default function MlJobCreateProgressDialog({
  open,
  jobName,
  workspace,
  frameworkLabel,
  stageIndex,
  running,
}: MlJobCreateProgressDialogProps) {
  const t = useTranslations("mlService.create.progress");

  const stepLine =
    stageIndex < ML_JOB_CREATE_STAGE_IDS.length
      ? t("stepOf", {
          current: stageIndex + 1,
          total: ML_JOB_CREATE_STAGE_IDS.length,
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
          resourceName={jobName}
          resourceMeta={`${workspace} · ${frameworkLabel}`}
          stepLine={stepLine}
        />

        <div className="custom-scrollbar max-h-[min(70dvh,28rem)] overflow-y-auto pe-1">
          <ProvisioningTimeline
            stageIds={ML_JOB_CREATE_STAGE_IDS}
            stagesNamespace="mlService.create.progress.stages"
            stageStatusNamespace="mlService.create.progress.stageStatus"
            stageIndex={stageIndex}
            failed={false}
            running={!running}
            variant="compact"
            showProgressHeader
            stageMs={900}
          />
        </div>
      </DialogContent>
    </Dialog>
  );
}