"use client";

import { Badge } from "@/components/ui/badge";
import { useTranslations } from "next-intl";
import { notebookDeploymentStatus } from "../lib/notebook-details-meta";
import type { NotebookRecord } from "../mock/types";

export default function NotebookDetailsStatusBadges({ notebook }: { notebook: NotebookRecord }) {
  const t = useTranslations("aiModels.notebooks.details");
  const deployment = notebookDeploymentStatus(notebook);

  const deploymentLabel =
    deployment === "succeeded"
      ? t("deploymentSucceeded")
      : deployment === "failed"
        ? t("deploymentFailed")
        : t("deploymentProvisioning");

  const deploymentColor =
    deployment === "succeeded" ? "success" : deployment === "failed" ? "error" : "warning";

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Badge variant="light" color={deploymentColor}>
        <span className="text-muted-foreground-xs font-normal">{t("deploymentBadge")}: </span>
        {deploymentLabel}
      </Badge>
      <Badge variant="light" color={notebook.status === "running" ? "success" : "gray"}>
        <span className="text-muted-foreground-xs font-normal">{t("runtimeBadge")}: </span>
        {t(`lifecycleStatus.${notebook.status}`)}
      </Badge>
    </div>
  );
}