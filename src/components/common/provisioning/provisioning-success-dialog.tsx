"use client";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { CheckCircleIcon } from "@/icons";
import type { ReactNode } from "react";

export type ProvisioningSummaryRow = {
  label: string;
  value: ReactNode;
};

interface ProvisioningSuccessDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  rows: ProvisioningSummaryRow[];
  footer: ReactNode;
}

export default function ProvisioningSuccessDialog({
  open,
  onOpenChange,
  title,
  description,
  rows,
  footer,
}: ProvisioningSuccessDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md" showCloseButton>
        <DialogHeader className="items-center text-center sm:items-center sm:text-center">
          <CheckCircleIcon
            className="mx-auto size-12 text-brand-cyan-600 motion-safe:animate-in motion-safe:fade-in motion-safe:zoom-in-95 motion-safe:duration-300 dark:text-brand-cyan-400 motion-reduce:animate-none"
            aria-hidden
          />
          <DialogTitle className="text-lg">{title}</DialogTitle>
          <DialogDescription className="text-muted-foreground-sm">{description}</DialogDescription>
        </DialogHeader>

        <dl className="space-y-3 rounded-md border border-gray-200 bg-gray-50/80 p-4 text-sm dark:border-gray-800 dark:bg-white/3">
          {rows.map((row) => (
            <div key={row.label} className="flex justify-between gap-3">
              <dt className="text-muted-foreground-sm">{row.label}</dt>
              <dd className="text-end font-medium text-brand-emphasis">{row.value}</dd>
            </div>
          ))}
        </dl>

        <DialogFooter className="border-t border-gray-200 bg-transparent pt-4 dark:border-gray-800">
          <div className="flex w-full flex-col gap-2">{footer}</div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}