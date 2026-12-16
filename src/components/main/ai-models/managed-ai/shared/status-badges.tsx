"use client";

import { Badge } from "@/components/ui/badge";
import { useFormatter, useTranslations } from "next-intl";
import type { EndpointStatus, RunStatus, SlaVerdict } from "../lib/types";

const RUN_COLORS: Record<RunStatus, "success" | "info" | "warning" | "error" | "gray"> = {
  none: "gray",
  queued: "warning",
  running: "info",
  succeeded: "success",
  failed: "error",
};

const ENDPOINT_COLORS: Record<EndpointStatus, "success" | "info" | "gray"> = {
  running: "success",
  provisioning: "info",
  decommissioned: "gray",
};

export function RunStatusBadge({ status }: { status: RunStatus }) {
  const t = useTranslations("aiModels.managedAi.status");
  return (
    <Badge variant="light" color={RUN_COLORS[status]} size="sm" className="rounded-full">
      {t(status)}
    </Badge>
  );
}

export function EndpointStatusBadge({ status }: { status: EndpointStatus }) {
  const t = useTranslations("aiModels.managedAi.status");
  return (
    <Badge variant="light" color={ENDPOINT_COLORS[status]} size="sm" className="rounded-full">
      {t(status)}
    </Badge>
  );
}

export function VerdictBadge({ verdict }: { verdict: SlaVerdict }) {
  const t = useTranslations("aiModels.managedAi.verdict");
  return (
    <Badge
      variant="light"
      color={verdict === "pass" ? "success" : "error"}
      size="sm"
      className="rounded-full"
    >
      {t(verdict)}
    </Badge>
  );
}

export function MetricResultBadge({ result, advisory }: { result: "pass" | "fail"; advisory?: boolean }) {
  const t = useTranslations("aiModels.managedAi.verdict");
  return (
    <Badge
      variant="light"
      color={result === "pass" ? "success" : advisory ? "warning" : "error"}
      size="sm"
      className="rounded-full"
    >
      {result === "pass" ? t("pass") : advisory ? t("advisory") : t("fail")}
    </Badge>
  );
}

/** Formats an ISO timestamp the same way across the Managed AI screens. */
export function useFormatDateTime() {
  const format = useFormatter();
  return (iso?: string) =>
    iso
      ? format.dateTime(new Date(iso), { dateStyle: "medium", timeStyle: "short" })
      : "—";
}
