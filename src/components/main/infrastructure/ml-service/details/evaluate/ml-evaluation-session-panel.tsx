"use client";

import MlJobStatusBadge from "../../shared/ml-job-status-badge";
import type { MlEvaluationTask } from "../../lib/evaluation-types";
import type { MlJobRecord } from "../../mock/types";
import { useTranslations } from "next-intl";

interface MlEvaluationSessionPanelProps {
  job: MlJobRecord;
  task: MlEvaluationTask;
  artifactName: string;
  sampleCount: number;
}

export default function MlEvaluationSessionPanel({
  job,
  task,
  artifactName,
  sampleCount,
}: MlEvaluationSessionPanelProps) {
  const t = useTranslations("mlService.details");
  const te = useTranslations("mlService.details.evaluate");
  const tp = useTranslations("mlService.details.evaluate.playground");

  const taskLabelKey =
    task === "image-classification"
      ? "imageClassification"
      : task === "text-classification"
        ? "textClassification"
        : task === "fraud-detection"
          ? "fraudDetection"
          : task === "text-generation"
            ? "textGeneration"
            : "unsupported";

  return (
    <div className="space-y-4 text-sm">
      <dl className="space-y-3">
        <SessionRow label={te("context.jobType")} value={t(`jobTypes.${job.jobType}`)} />
        <SessionRow label={te("context.evaluationTask")} value={te(`tasks.${taskLabelKey}`)} />
        <SessionRow label={te("context.artifact")} value={artifactName} />
        <div className="flex flex-wrap items-center justify-between gap-2">
          <dt className="text-muted-foreground-xs">{te("context.status")}</dt>
          <dd>
            <MlJobStatusBadge status={job.status} />
          </dd>
        </div>
        <SessionRow
          label={tp("preparedSamples")}
          value={String(sampleCount)}
        />
      </dl>
      <p className="text-pretty text-muted-foreground-xs leading-relaxed">{tp("sessionNote")}</p>
    </div>
  );
}

function SessionRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-0.5">
      <dt className="text-muted-foreground-xs">{label}</dt>
      <dd className="font-medium text-gray-800 dark:text-white/90">{value}</dd>
    </div>
  );
}