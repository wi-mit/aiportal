"use client";

import DashboardPageHero from "@/components/common/dashboard-page-hero";
import ApprovalRequestsInbox from "@/components/common/approval/approval-requests-inbox";
import { useTranslations } from "next-intl";

export default function NotebookApprovalRequestsScreen() {
  const t = useTranslations("aiModels.notebooks.approvalRequests");

  return (
    <div className="pb-8">
      <DashboardPageHero
        breadcrumbLabel={t("breadcrumbLabel")}
        crumbs={[
          { label: t("crumbs.home"), href: "/" },
          { label: t("crumbs.aiModels"), href: "/ai-models/notebooks" },
          { label: t("crumbs.notebooks"), href: "/ai-models/notebooks" },
          { label: t("crumbs.approvals") },
        ]}
        title={t("title")}
        subtitle={t("subtitle")}
      />
      <ApprovalRequestsInbox resourceKind="notebook" />
    </div>
  );
}