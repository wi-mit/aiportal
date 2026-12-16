"use client";

import { Badge } from "@/components/ui/badge";
import { cn } from "@/utils";
import type { VolumeLifecycleStatus } from "../mock/types";
import { useTranslations } from "next-intl";
interface VolumeStatusBadgeProps {
  status: VolumeLifecycleStatus;
  className?: string;
}

export default function VolumeStatusBadge({ status, className }: VolumeStatusBadgeProps) {
  const t = useTranslations("storage.volumeStatus");
  const spinning =
    status === "creating" ||
    status === "resizing" ||
    status === "attaching" ||
    status === "detaching";
  const color =
    status === "error"
      ? "error"
      : status === "available"
        ? "success"
        : status === "deleting"
          ? "gray"
          : "info";

  return (
    <Badge
      variant="light"
      color={color}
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