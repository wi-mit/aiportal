"use client";

import { Badge } from "@/components/ui/badge";
import { cn } from "@/utils";
import { useTranslations } from "next-intl";
import type { ModelAvailabilityStatus } from "../mock/types";

interface ModelStatusBadgeProps {
  status: ModelAvailabilityStatus;
  sharedInferenceAvailable: boolean;
  className?: string;
}

export default function ModelStatusBadge({
  status,
  sharedInferenceAvailable,
  className,
}: ModelStatusBadgeProps) {
  const t = useTranslations("aiModels.availability");

  let label = t("ready");
  let color: "success" | "warning" | "error" | "gray" = "success";

  if (status === "restricted") {
    label = t("restricted");
    color = "error";
  } else if (status === "temporarily-unavailable") {
    label = t("temporarilyUnavailable");
    color = "warning";
  } else if (sharedInferenceAvailable) {
    label = t("readyToUse");
    color = "success";
  } else {
    label = t("noSharedInference");
    color = "gray";
  }

  return (
    <Badge
      variant="light"
      color={color}
      size="sm"
      className={cn(className)}
    >
      {label}
    </Badge>
  );
}
