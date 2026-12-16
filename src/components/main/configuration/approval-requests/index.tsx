"use client";

import DashboardPageHero from "@/components/common/dashboard-page-hero";
import ApprovalRequestsInbox from "@/components/common/approval/approval-requests-inbox";
import { useTranslations } from "next-intl";

export default function ApprovalRequestsScreen() {
  const t = useTranslations("configuration.approvalRequests");

  return (
    <div className="pb-8">
      <DashboardPageHero
        breadcrumbLabel={t("breadcrumbLabel")}
        crumbs={[
          { label: t("crumbs.home"), href: "/" },
          { label: t("crumbs.configuration"), href: "/configuration/general-settings" },
          { label: t("crumbs.approvals") },
        ]}
        title={t("title")}
        subtitle={t("subtitle")}
      />
      <ApprovalRequestsInbox />
    </div>
  );
}