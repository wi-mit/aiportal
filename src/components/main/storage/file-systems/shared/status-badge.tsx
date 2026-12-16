"use client";

import { Badge } from "@/components/ui/badge";
import { cn } from "@/utils";
import { useTranslations } from "next-intl";
import type { FileSystemLifecycleStatus } from "../mock/types";
import { fileSystemStatusTranslationKey } from "../lib/status-labels";

type BadgeColor = "success" | "info" | "gray" | "error" | "warning";

function statusColor(status: string): BadgeColor {
  switch (status) {
    case "ACTIVE":
      return "success";
    case "PROVISIONING":
    case "UPDATING":
      return "info";
    case "FAILED":
      return "error";
    case "DELETING":
      return "warning";
    case "REGISTERED":
    default:
      return "gray";
  }
}

export default function FileSystemStatusBadge({
  status,
  className,
}: {
  status: FileSystemLifecycleStatus | string;
  className?: string;
}) {
  const t = useTranslations("fileSystems.listing");
  const key = fileSystemStatusTranslationKey(status);
  const spinning = status === "PROVISIONING" || status === "UPDATING" || status === "DELETING";

  return (
    <Badge
      variant="light"
      color={statusColor(status)}
      size="sm"
      className={cn("gap-1.5 font-medium", className)}
    >
      {spinning ? (
        <span
          className="size-3 shrink-0 animate-spin rounded-full border-2 border-current border-t-transparent"
          aria-hidden
        />
      ) : null}
      {t(key)}
    </Badge>
  );
}