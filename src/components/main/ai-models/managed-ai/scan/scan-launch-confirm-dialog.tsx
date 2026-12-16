"use client";

import {
  appBrandOutlineButtonClass,
  appPrimaryButtonClass,
} from "@/components/common/app-button-classes";
import KeyValueRow from "@/components/common/key-value-row";
import WizardLaunchPaceFooter from "@/components/common/provisioning/wizard-launch-pace-footer";
import { getCompartmentLabel } from "@/components/main/compute/lib/compartments";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { PlayIcon } from "@/icons";
import { useTranslations } from "next-intl";
import { repositoryLabelFromUrl } from "./scan-pending-storage";

export interface ScanLaunchConfirmValues {
  repositoryUrl: string;
  branch: string;
  path: string;
  compartmentId: string;
}

interface ScanLaunchConfirmDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  values: ScanLaunchConfirmValues;
  launching: boolean;
  fastDemoMode: boolean;
  onFastDemoModeChange: (checked: boolean) => void;
  onConfirm: () => void;
}

export default function ScanLaunchConfirmDialog({
  open,
  onOpenChange,
  values,
  launching,
  fastDemoMode,
  onFastDemoModeChange,
  onConfirm,
}: ScanLaunchConfirmDialogProps) {
  const t = useTranslations("aiModels.managedAi.scan.launchDialog");

  const branchDisplay = values.branch.trim() || t("defaultBranch");
  const pathDisplay = values.path.trim() || t("rootPath");

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="gap-0 overflow-hidden p-0 sm:max-w-xl">
        <div className="max-h-[min(70dvh,28rem)] overflow-y-auto px-6 pt-6">
          <DialogHeader>
            <DialogTitle>{t("title")}</DialogTitle>
            <DialogDescription>{t("description")}</DialogDescription>
          </DialogHeader>
          <dl className="mt-4 space-y-2 text-sm">
            <KeyValueRow
              label={t("repository")}
              value={repositoryLabelFromUrl(values.repositoryUrl)}
            />
            <KeyValueRow label={t("branch")} value={branchDisplay} />
            <KeyValueRow label={t("path")} value={pathDisplay} />
            <KeyValueRow
              label={t("compartment")}
              value={getCompartmentLabel(values.compartmentId)}
            />
          </dl>
          <p className="mt-3 pb-2 text-muted-foreground-xs">{t("warning")}</p>
        </div>
        <WizardLaunchPaceFooter
          flushFooter
          switchId="managed-ai-scan-launch-fast-demo-mode"
          fastDemoMode={fastDemoMode}
          onFastDemoModeChange={onFastDemoModeChange}
          launching={launching}
          onCancel={() => onOpenChange(false)}
          onConfirm={onConfirm}
          cancelLabel={t("backToForm")}
          confirmLabel={
            <>
              <PlayIcon className="size-4 shrink-0" />
              {t("confirm")}
            </>
          }
          cancelClassName={appBrandOutlineButtonClass}
          confirmClassName={appPrimaryButtonClass}
        />
      </DialogContent>
    </Dialog>
  );
}