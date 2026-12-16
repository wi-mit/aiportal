"use client";

import {
  appOutlineButtonClass,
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
import type { ApprovalRequest } from "@/lib/approval-requests/types";
import { useTranslations } from "next-intl";

export type ApprovalDecisionKind = "approve" | "reject";

interface ApprovalDecisionConfirmDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  decision: ApprovalDecisionKind | null;
  request: ApprovalRequest | null;
  onConfirm: () => void;
}

export default function ApprovalDecisionConfirmDialog({
  open,
  onOpenChange,
  decision,
  request,
  onConfirm,
}: ApprovalDecisionConfirmDialogProps) {
  const t = useTranslations("configuration.approvalRequests");
  const tCommon = useTranslations("common");
  const tApproval = useTranslations("common.approvalRequests");

  if (!decision || !request) {
    return null;
  }

  const actionLabel = tApproval(`action.${request.action}`);
  const title =
    decision === "approve" ? t("confirmApproveTitle") : t("confirmRejectTitle");
  const description =
    decision === "approve"
      ? t("confirmApproveDescription", {
          action: actionLabel,
          name: request.resourceName,
        })
      : t("confirmRejectDescription", {
          action: actionLabel,
          name: request.resourceName,
        });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <DialogFooter className="gap-2 sm:gap-2">
          <Button
            type="button"
            variant="outline"
            className={appOutlineButtonClass}
            onClick={() => onOpenChange(false)}
          >
            {tCommon("cancel")}
          </Button>
          {decision === "reject" ? (
            <Button
              type="button"
              variant="brandOutline"
              className={appOutlineButtonClass}
              onClick={onConfirm}
            >
              {t("reject")}
            </Button>
          ) : (
            <Button
              type="button"
              variant="brand"
              className={appPrimaryButtonClass}
              onClick={onConfirm}
            >
              {t("approve")}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}