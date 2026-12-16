"use client";

import { Badge } from "@/components/ui/badge";
import { useTranslations } from "next-intl";
import type { HarnessDeploymentStatus } from "../mock/types";

const STATUS_COLORS: Record<
  HarnessDeploymentStatus,
  "success" | "info" | "error" | "gray" | "warning"
> = {
  running: "success",
  provisioning: "info",
  queued: "warning",
  scheduled: "warning",
  failed: "error",
  stopped: "gray",
};

export default function HarnessStatusBadge({ status }: { status: HarnessDeploymentStatus }) {
  const t = useTranslations("aiModels.modelServing.harness.listing.status");
  return (
    <Badge
      variant="light"
      color={STATUS_COLORS[status] ?? "gray"}
      size="sm"
      className="rounded-full"
    >
      {t(status)}
    </Badge>
  );
}