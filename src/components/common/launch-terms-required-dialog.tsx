"use client";

import { appPrimaryButtonClass } from "@/components/common/app-button-classes";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface LaunchTermsRequiredDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  ackLabel: string;
}

export default function LaunchTermsRequiredDialog({
  open,
  onOpenChange,
  title,
  description,
  ackLabel,
}: LaunchTermsRequiredDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button
            type="button"
            className={appPrimaryButtonClass}
            onClick={() => onOpenChange(false)}
          >
            {ackLabel}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}