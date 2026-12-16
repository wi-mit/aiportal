"use client";

import { Badge } from "@/components/ui/badge";
import { useTranslations } from "next-intl";
import type { MlJobStatus } from "../mock/types";

const tone: Record<
  MlJobStatus,
  "success" | "warning" | "error" | "gray" | "info"
> = {
  draft: "gray",
  queued: "info",
  preparing: "info",
  running: "success",
  stopping: "warning",
  stopped: "gray",
  completed: "success",
  failed: "error",
  cancelled: "gray",
};

export default function MlJobStatusBadge({ status }: { status: MlJobStatus }) {
  const t = useTranslations("mlService.status");
  return (
    <Badge variant="light" color={tone[status]} size="sm" className="rounded-full">
      {t(status)}
    </Badge>
  );
}