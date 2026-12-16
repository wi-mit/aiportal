"use client";

import { appPrimaryButtonClass } from "@/components/common/app-button-classes";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useTranslations } from "next-intl";

interface ProfileConfirmDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  workloadName: string;
  scenarioName: string;
  /** Number of running endpoints that will be decommissioned. */
  runningEndpoints: number;
  onConfirm: () => void;
}

export default function ProfileConfirmDialog({
  open,
  onOpenChange,
  workloadName,
  scenarioName,
  runningEndpoints,
  onConfirm,
}: ProfileConfirmDialogProps) {
  const t = useTranslations("aiModels.managedAi.profileDialog");
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t("title")}</DialogTitle>
          <DialogDescription>
            {t("description", { workload: workloadName, scenario: scenarioName })}
          </DialogDescription>
        </DialogHeader>
        {runningEndpoints > 0 ? (
          <Alert variant="warning">
            <AlertTitle>{t("warningTitle")}</AlertTitle>
            <AlertDescription>{t("warningBody", { count: runningEndpoints })}</AlertDescription>
          </Alert>
        ) : (
          <p className="rounded-md border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-700 dark:border-gray-800 dark:bg-white/3 dark:text-gray-200">
            {t("readyBody")}
          </p>
        )}
        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            {t("cancel")}
          </Button>
          <Button
            type="button"
            className={appPrimaryButtonClass}
            onClick={() => {
              onConfirm();
              onOpenChange(false);
            }}
          >
            {t("confirm")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
