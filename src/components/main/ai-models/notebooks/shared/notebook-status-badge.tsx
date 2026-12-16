"use client";

import { Badge } from "@/components/ui/badge";
import { cn } from "@/utils";
import { useTranslations } from "next-intl";
import type { NotebookStatus } from "../mock/types";

const tone: Record<
  NotebookStatus,
  "success" | "warning" | "error" | "gray" | "info"
> = {
  running: "success",
  starting: "warning",
  restarting: "warning",
  stopping: "warning",
  provisioning: "info",
  failed: "error",
  stopped: "gray",
  deleting: "gray",
};

export default function NotebookStatusBadge({
  status,
  className,
}: {
  status: NotebookStatus;
  className?: string;
}) {
  const t = useTranslations("aiModels.notebooks.status");
  return (
    <Badge
      variant="light"
      color={tone[status]}
      size="sm"
      className={cn("rounded-full", className)}
    >
      {t(status)}
    </Badge>
  );
}