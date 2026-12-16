"use client";

import KeyValueRow from "@/components/common/key-value-row";
import WizardLaunchPaceFooter from "@/components/common/provisioning/wizard-launch-pace-footer";
import {
  appBrandOutlineButtonClass,
  appPrimaryButtonClass,
} from "@/components/common/app-button-classes";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { PlayIcon } from "@/icons";
import {
  formatCpuMemory,
  formatGpuConfig,
  getComputeShape,
} from "../catalog/compute-shapes";
import { getCompartmentLabel } from "../lib/compartments";
import type { ComputeInstanceFormValues } from "../lib/schema";
import { useTranslations } from "next-intl";

interface ComputeLaunchConfirmDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  values: ComputeInstanceFormValues;
  launching: boolean;
  fastDemoMode: boolean;
  onFastDemoModeChange: (checked: boolean) => void;
  onConfirm: () => void;
}

export default function ComputeLaunchConfirmDialog({
  open,
  onOpenChange,
  values,
  launching,
  fastDemoMode,
  onFastDemoModeChange,
  onConfirm,
}: ComputeLaunchConfirmDialogProps) {
  const t = useTranslations("compute.wizard");
  const tCapacity = useTranslations("compute.capacityType");
  const shape = getComputeShape(values.shapeId);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="gap-0 overflow-hidden p-0 sm:max-w-xl">
        <div className="max-h-[min(70dvh,28rem)] overflow-y-auto px-6 pt-6">
          <DialogHeader>
            <DialogTitle>{t("launchDialog.title")}</DialogTitle>
            <DialogDescription>{t("launchDialog.description")}</DialogDescription>
          </DialogHeader>
          <dl className="mt-4 space-y-2 text-sm">
            <KeyValueRow label={t("launchDialog.instanceName")} value={values.instanceName} />
            <KeyValueRow
              label={t("launchDialog.compartment")}
              value={getCompartmentLabel(values.compartmentId)}
            />
            <KeyValueRow
              label={t("launchDialog.shape")}
              value={shape?.displayName ?? values.shapeId}
            />
            {shape && shape.gpuQuantity > 0 ? (
              <KeyValueRow label={t("launchDialog.gpu")} value={formatGpuConfig(shape)} />
            ) : null}
            <KeyValueRow
              label={t("launchDialog.cpuMemory")}
              value={shape ? formatCpuMemory(shape) : "—"}
            />
            <KeyValueRow
              label={t("launchDialog.capacity")}
              value={tCapacity(values.capacityType)}
            />
            <KeyValueRow
              label={t("launchDialog.bootVolume")}
              value={`${values.bootVolumeSizeGb} GB`}
            />
            <KeyValueRow
              label={t("launchDialog.fileShares")}
              value={String(values.nfsMounts.length)}
            />
            <KeyValueRow
              label={t("launchDialog.network")}
              value={
                values.assignPublicIpv4
                  ? t("launchDialog.publicEnabled")
                  : t("launchDialog.privateOnly")
              }
            />
          </dl>
          <p className="mt-3 pb-2 text-muted-foreground-xs">{t("launchDialog.warning")}</p>
        </div>
        <WizardLaunchPaceFooter
          flushFooter
          switchId="compute-launch-fast-demo-mode"
          fastDemoMode={fastDemoMode}
          onFastDemoModeChange={onFastDemoModeChange}
          launching={launching}
          onCancel={() => onOpenChange(false)}
          onConfirm={onConfirm}
          cancelLabel={t("launchDialog.backToReview")}
          confirmLabel={
            <>
              <PlayIcon className="size-4 shrink-0" />
              {t("launchDialog.confirm")}
            </>
          }
          cancelClassName={appBrandOutlineButtonClass}
          confirmClassName={appPrimaryButtonClass}
        />
      </DialogContent>
    </Dialog>
  );
}