"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import type { ApprovalAction, ApprovalResourceKind } from "@/lib/approval-requests/types";
import { useTranslations } from "next-intl";
import { useState } from "react";

const pairedDialogActionClass =
  "h-11 min-h-11 max-h-11 shrink-0 px-5 py-0 leading-none w-full sm:w-auto";

interface RequestApprovalSubmitDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  resourceName: string;
  action: ApprovalAction;
  resourceKind: ApprovalResourceKind;
  approverSummary: string;
  onSubmit: (reason?: string) => void;
  submitting?: boolean;
}

export default function RequestApprovalSubmitDialog({
  open,
  onOpenChange,
  resourceName,
  action,
  resourceKind,
  approverSummary,
  onSubmit,
  submitting = false,
}: RequestApprovalSubmitDialogProps) {
  const t = useTranslations("common.approvalRequests");
  const [reason, setReason] = useState("");

  const title =
    action === "stop" ? t("submitStopTitle") : t("submitDeleteTitle");

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        onOpenChange(next);
        if (!next) {
          setReason("");
        }
      }}
    >
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>
            {t("submitDescription", {
              name: resourceName,
              resource: t(`resourceKind.${resourceKind}`),
            })}
          </DialogDescription>
        </DialogHeader>
        <p className="text-sm text-muted-foreground-sm">{t("approverRouting", { names: approverSummary })}</p>
        <div>
          <label htmlFor="approval-reason" className="text-sm font-medium text-brand-emphasis">
            {t("reasonLabel")}
          </label>
          <Textarea
            id="approval-reason"
            className="mt-2 min-h-20"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder={t("reasonPlaceholder")}
            disabled={submitting}
          />
        </div>
        <DialogFooter className="flex-row items-center justify-end gap-2">
          <Button
            type="button"
            variant="brandOutline"
            className={pairedDialogActionClass}
            disabled={submitting}
            onClick={() => onOpenChange(false)}
          >
            {t("cancel")}
          </Button>
          <Button
            type="button"
            variant="brand"
            className={pairedDialogActionClass}
            disabled={submitting}
            onClick={() => onSubmit(reason.trim() || undefined)}
          >
            {t("submitRequest")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}