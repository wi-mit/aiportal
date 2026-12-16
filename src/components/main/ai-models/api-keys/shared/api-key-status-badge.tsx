"use client";

import { Badge } from "@/components/ui/badge";
import { useTranslations } from "next-intl";
import type { ApiKeyStatus } from "../../deployments/mock/types";

const tone: Record<ApiKeyStatus, "success" | "gray"> = {
  active: "success",
  revoked: "gray",
};

export default function ApiKeyStatusBadge({ status }: { status: ApiKeyStatus }) {
  const t = useTranslations("aiModels.apiKeys.statuses");
  return (
    <Badge variant="light" color={tone[status]} size="sm" className="rounded-full">
      {t(status)}
    </Badge>
  );
}
