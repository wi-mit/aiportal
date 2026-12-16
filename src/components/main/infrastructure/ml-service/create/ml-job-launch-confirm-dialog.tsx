"use client";

import KeyValueRow from "@/components/common/key-value-row";
import WizardLaunchPaceFooter from "@/components/common/provisioning/wizard-launch-pace-footer";
import { getComputeShape } from "@/components/main/compute/catalog/compute-shapes";
import { getCompartmentLabel } from "@/components/main/compute/lib/compartments";
import {
  gpuBrandOutlineActionClass,
  gpuPrimaryActionClass,
} from "@/components/main/infrastructure/gpu-instances/shared/gpu-button-classes";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { PlayIcon } from "@/icons";
import { useTranslations } from "next-intl";
import { summarizeMlFramework } from "../lib/compatibility";
import type { MlJobFormValues } from "../lib/schema";

interface MlJobLaunchConfirmDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  values: MlJobFormValues;
  launching: boolean;
  fastDemoMode: boolean;
  onFastDemoModeChange: (checked: boolean) => void;
  onConfirm: () => void;
}

export default function MlJobLaunchConfirmDialog({
  open,
  onOpenChange,
  values,
  launching,
  fastDemoMode,
  onFastDemoModeChange,
  onConfirm,
}: MlJobLaunchConfirmDialogProps) {
  const t = useTranslations("mlService.create.launchDialog");
  const tReview = useTranslations("mlService.create.wizard.review");
  const shape = getComputeShape(values.shapeId);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="gap-0 overflow-hidden p-0 sm:max-w-xl">
        <div className="max-h-[min(70dvh,28rem)] overflow-y-auto px-6 pt-6">
          <DialogHeader>
            <DialogTitle>{t("title")}</DialogTitle>
            <DialogDescription>{t("description")}</DialogDescription>
          </DialogHeader>
          <dl className="mt-4 space-y-2 text-sm">
            <KeyValueRow label={t("jobName")} value={values.name} />
            <KeyValueRow
              label={t("compartment")}
              value={getCompartmentLabel(values.compartmentId)}
            />
            <KeyValueRow
              label={t("jobType")}
              value={tReview(`jobTypes.${values.jobType}`)}
            />
            <KeyValueRow label={t("framework")} value={summarizeMlFramework(values)} />
            <KeyValueRow
              label={t("shape")}
              value={shape?.displayName ?? values.shapeId}
            />
          </dl>
          <p className="mt-3 pb-2 text-muted-foreground-xs">{t("warning")}</p>
        </div>
        <WizardLaunchPaceFooter
          flushFooter
          switchId="ml-job-launch-fast-demo-mode"
          fastDemoMode={fastDemoMode}
          onFastDemoModeChange={onFastDemoModeChange}
          launching={launching}
          onCancel={() => onOpenChange(false)}
          onConfirm={onConfirm}
          cancelLabel={t("backToReview")}
          confirmLabel={
            <>
              <PlayIcon className="size-4 shrink-0" />
              {t("confirm")}
            </>
          }
          cancelClassName={gpuBrandOutlineActionClass}
          confirmClassName={gpuPrimaryActionClass}
        />
      </DialogContent>
    </Dialog>
  );
}