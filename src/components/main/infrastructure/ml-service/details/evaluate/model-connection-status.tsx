"use client";

import { Badge } from "@/components/ui/badge";
import { cn } from "@/utils";
import { useTranslations } from "next-intl";
import type { InferenceConnectionStatus } from "../../lib/inference-types";

interface ModelConnectionStatusProps {
  status: InferenceConnectionStatus;
  providerConfigured: boolean;
  className?: string;
}

const badgeColor: Record<
  InferenceConnectionStatus,
  "light" | "success" | "warning" | "error" | "info"
> = {
  not_connected: "warning",
  connecting: "info",
  ready: "success",
  processing: "info",
  completed: "success",
  failed: "error",
};

export default function ModelConnectionStatusBadge({
  status,
  providerConfigured,
  className,
}: ModelConnectionStatusProps) {
  const t = useTranslations("mlService.details.evaluate.connection");
  const labelKey = providerConfigured ? status : "not_connected";

  return (
    <Badge variant="light" color={badgeColor[labelKey]} size="sm" className={cn(className)}>
      {t(labelKey)}
    </Badge>
  );
}