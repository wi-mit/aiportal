"use client";

import { Badge } from "@/components/ui/badge";
import { cn } from "@/utils";
import { useTranslations } from "next-intl";
import type { VcnLifecycleStatus } from "../mock/types";

type BadgeColor = "success" | "info" | "error";

function statusColor(status: VcnLifecycleStatus): BadgeColor {
  switch (status) {
    case "AVAILABLE":
      return "success";
    case "PROVISIONING":
      return "info";
    case "FAILED":
    default:
      return "error";
  }
}

export default function VcnStatusBadge({
  status,
  className,
}: {
  status: VcnLifecycleStatus;
  className?: string;
}) {
  const t = useTranslations("network.status");
  const spinning = status === "PROVISIONING";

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
      {t(status)}
    </Badge>
  );
}