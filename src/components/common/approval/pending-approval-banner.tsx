"use client";

import { Link } from "@/i18n/navigation";
import { cn } from "@/utils";
import { useTranslations } from "next-intl";
import type { ApprovalAction } from "@/lib/approval-requests/types";

interface PendingApprovalBannerProps {
  action: ApprovalAction;
  className?: string;
  inboxHref?: string;
}

export default function PendingApprovalBanner({
  action,
  className,
  inboxHref = "/configuration/approval-requests",
}: PendingApprovalBannerProps) {
  const t = useTranslations("common.approvalRequests");

  return (
    <div
      role="status"
      className={cn(
        "rounded-md border border-brand-purple-200 bg-brand-purple-50/80 px-4 py-3 text-sm text-gray-800 dark:border-brand-purple-500/30 dark:bg-brand-purple-500/10 dark:text-white/90",
        className,
      )}
    >
      <p className="font-medium text-brand-emphasis">
        {action === "stop" ? t("pendingStopTitle") : t("pendingDeleteTitle")}
      </p>
      <p className="mt-1 text-muted-foreground-sm">{t("pendingBody")}</p>
      <Link
        href={inboxHref}
        className="mt-2 inline-block text-sm font-medium text-brand-600 underline-offset-2 hover:underline dark:text-brand-300"
      >
        {t("viewInbox")}
      </Link>
    </div>
  );
}