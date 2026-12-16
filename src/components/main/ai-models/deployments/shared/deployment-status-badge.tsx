"use client";

import { Badge } from "@/components/ui/badge";
import { useTranslations } from "next-intl";
import type { DeploymentStatus } from "../mock/types";

const tone: Record<
  DeploymentStatus,
  "success" | "warning" | "error" | "gray" | "info"
> = {
  running: "success",
  provisioning: "warning",
  failed: "error",
  stopped: "gray",
  cancelled: "gray",
  starting: "info",
  stopping: "warning",
  restarting: "warning",
  deleting: "warning",
};

export default function DeploymentStatusBadge({
  status,
}: {
  status: DeploymentStatus;
}) {
  const t = useTranslations("aiModels.deployments.status");
  return (
    <Badge variant="light" color={tone[status]} size="sm" className="rounded-full">
      {t(status)}
    </Badge>
  );
}
