"use client";

import { Badge } from "@/components/ui/badge";
import { useTranslations } from "next-intl";
import type { ModelEndpointRecord } from "../../deployments/mock/types";

const tone: Record<
  ModelEndpointRecord["status"],
  "success" | "warning" | "error"
> = {
  healthy: "success",
  degraded: "warning",
  unavailable: "error",
};

export default function EndpointHealthBadge({
  status,
}: {
  status: ModelEndpointRecord["status"];
}) {
  const t = useTranslations("aiModels.endpoints.health");
  return (
    <Badge variant="light" color={tone[status]} size="sm" className="rounded-full">
      {t(status)}
    </Badge>
  );
}
