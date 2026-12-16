"use client";

import MlJobStatusBadge from "../../shared/ml-job-status-badge";
import ModelConnectionStatusBadge from "./model-connection-status";
import type { InferenceConnectionStatus } from "../../lib/inference-types";
import type { MlJobRecord } from "../../mock/types";
import { useTranslations } from "next-intl";

interface EvaluateContextHeaderProps {
  job: MlJobRecord;
  taskLabel: string;
  artifactName: string;
  modelSourceLabel: string;
  connectionStatus: InferenceConnectionStatus;
  providerConfigured: boolean;
}

export default function EvaluateContextHeader({
  job,
  taskLabel,
  artifactName,
  modelSourceLabel,
  connectionStatus,
  providerConfigured,
}: EvaluateContextHeaderProps) {
  const t = useTranslations("mlService.details.evaluate.context");

  return (
    <dl className="mb-4 flex flex-col gap-3 border-b border-gray-200 pb-4 text-sm sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-6 sm:gap-y-2 dark:border-gray-800">
      <ContextItem label={t("job")} value={job.displayName ?? job.name} />
      <ContextItem label={t("evaluationTask")} value={taskLabel} />
      <ContextItem label={t("artifact")} value={artifactName} />
      <ContextItem label={t("modelSource")} value={modelSourceLabel} />
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-muted-foreground-xs">{t("connection")}</span>
        <ModelConnectionStatusBadge
          status={connectionStatus}
          providerConfigured={providerConfigured}
        />
      </div>
      <div className="flex items-center gap-2">
        <span className="text-muted-foreground-xs">{t("status")}</span>
        <MlJobStatusBadge status={job.status} />
      </div>
    </dl>
  );
}

function ContextItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex min-w-0 flex-wrap items-baseline gap-x-1.5 gap-y-0.5">
      <dt className="text-muted-foreground-xs">{label}</dt>
      <dd className="font-medium text-gray-800 dark:text-white/90">{value}</dd>
    </div>
  );
}