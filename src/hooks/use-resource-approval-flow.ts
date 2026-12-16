"use client";

import {
  resolveApprovers,
} from "@/lib/approval-requests/resolve-approvers";
import type {
  ApprovalAction,
  ApprovalResourceKind,
} from "@/lib/approval-requests/types";
import { useTranslations } from "next-intl";
import { useCallback, useState } from "react";
import { useApprovalRequestsStore } from "./use-approval-requests-store";

interface SubmitResourceApprovalInput {
  resourceKind: ApprovalResourceKind;
  resourceId: string;
  resourceName: string;
  projectId?: string;
  action: ApprovalAction;
  reason?: string;
}

export function useResourceApprovalFlow() {
  const { createRequest } = useApprovalRequestsStore();
  const t = useTranslations("common.approvalRequests");
  const [toast, setToast] = useState<{ title: string; description?: string } | null>(
    null,
  );

  const approverSummary = useCallback((projectId?: string) => {
    return resolveApprovers(projectId)
      .map((a) => a.name)
      .join(", ");
  }, []);

  const submitResourceApproval = useCallback(
    (input: SubmitResourceApprovalInput, onAfter?: () => void) => {
      const record = createRequest(input);
      const emails = record.approvers.map((a) => a.email).join(", ");
      setToast({
        title: t("submittedToastTitle"),
        description: t("submittedToastEmail", { emails }),
      });
      onAfter?.();
    },
    [createRequest, t],
  );

  const clearToast = useCallback(() => setToast(null), []);

  return {
    submitResourceApproval,
    toast,
    clearToast,
    approverSummary,
  };
}