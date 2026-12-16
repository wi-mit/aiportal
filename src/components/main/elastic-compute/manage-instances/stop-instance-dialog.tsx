"use client";

import { appOutlineButtonClass } from "@/components/common/app-button-classes";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { OctagonAlertIcon } from "@/icons";
import { useTranslations } from "next-intl";

interface StopInstanceDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function StopInstanceDialog({
  open,
  onOpenChange,
}: StopInstanceDialogProps) {
  const t = useTranslations("manageElasticInstances.stopDialog");

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md rounded-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-brand-500">
            <OctagonAlertIcon className="size-5 text-brand-purple-500" />
            {t("title")}
          </DialogTitle>
          <DialogDescription className="text-start text-sm text-gray-600 dark:text-gray-400">
            {t("description")}
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="gap-2 sm:justify-end">
          <DialogClose
            render={
              <Button type="button" variant="outline" className={appOutlineButtonClass}>
                {t("cancel")}
              </Button>
            }
          />
          <Button
            type="button"
            variant="destructive"
            onClick={() => onOpenChange(false)}
          >
            {t("confirm")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
