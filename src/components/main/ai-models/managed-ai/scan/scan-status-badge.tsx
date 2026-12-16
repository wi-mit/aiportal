"use client";

import { Badge } from "@/components/ui/badge";
import { useTranslations } from "next-intl";

export type ScanFlowStatus = "provisioning" | "completed" | "failed";

const tone: Record<ScanFlowStatus, "success" | "info" | "error"> = {
  provisioning: "info",
  completed: "success",
  failed: "error",
};

interface ScanStatusBadgeProps {
  status: ScanFlowStatus;
  className?: string;
}

export default function ScanStatusBadge({ status, className }: ScanStatusBadgeProps) {
  const t = useTranslations("aiModels.managedAi.scan.provisioning.status");
  const label =
    status === "completed" ? t("completed") : status === "failed" ? t("failed") : t("scanning");

  return (
    <Badge variant="light" color={tone[status]} size="sm" className={className}>
      {label}
    </Badge>
  );
}