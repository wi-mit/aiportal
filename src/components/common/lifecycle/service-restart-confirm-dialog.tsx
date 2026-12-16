"use client";

import {
  appBrandOutlineButtonClass,
  appPrimaryButtonClass,
} from "@/components/common/app-button-classes";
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

interface ServiceRestartConfirmDialogProps {
  open: boolean;
  resourceName?: string;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
  pending?: boolean;
}

export default function ServiceRestartConfirmDialog({
  open,
  resourceName,
  onOpenChange,
  onConfirm,
  pending = false,
}: ServiceRestartConfirmDialogProps) {
  const t = useTranslations("common.serviceRestart.confirm");

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md" showCloseButton>
        <DialogHeader>
          <DialogTitle>{t("title")}</DialogTitle>
          <DialogDescription>
            {resourceName ? (
              <span className="mb-2 block font-medium text-gray-800 dark:text-white/90">
                {resourceName}
              </span>
            ) : null}
            {t("body")}
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            className={appBrandOutlineButtonClass}
            disabled={pending}
            onClick={() => onOpenChange(false)}
          >
            {t("cancel")}
          </Button>
          <Button
            type="button"
            className={appPrimaryButtonClass}
            disabled={pending}
            onClick={onConfirm}
          >
            {t("confirm")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}