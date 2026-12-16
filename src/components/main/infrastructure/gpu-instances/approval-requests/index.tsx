"use client";

import DashboardPageHero from "@/components/common/dashboard-page-hero";
import ApprovalRequestsInbox from "@/components/common/approval/approval-requests-inbox";
import { useTranslations } from "next-intl";

export default function GpuApprovalRequestsScreen() {
  const t = useTranslations("gpuInstances.approvalRequests");

  return (
    <div className="pb-8">
      <DashboardPageHero
        breadcrumbLabel={t("breadcrumbLabel")}
        crumbs={[
          { label: t("crumbs.home"), href: "/" },
          { label: t("crumbs.infrastructure"), href: "/infrastructure/gpu-instances" },
          { label: t("crumbs.gpuInstances"), href: "/infrastructure/gpu-instances" },
          { label: t("crumbs.approvals") },
        ]}
        title={t("title")}
        subtitle={t("subtitle")}
      />
      <ApprovalRequestsInbox resourceKind="gpu_instance" />
    </div>
  );
}