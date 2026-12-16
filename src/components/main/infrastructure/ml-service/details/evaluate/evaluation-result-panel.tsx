"use client";

import { Badge } from "@/components/ui/badge";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { ChevronDownIcon } from "@/icons";
import { cn } from "@/utils";
import { useTranslations } from "next-intl";
import type { DemoEvaluationResult } from "../../lib/evaluation-types";
import ClassProbabilityBars from "./class-probability-bars";

interface EvaluationResultPanelProps {
  result: DemoEvaluationResult | null;
  running: boolean;
  taskEmptyHint?: string;
}

export default function EvaluationResultPanel({
  result,
  running,
  taskEmptyHint,
}: EvaluationResultPanelProps) {
  const t = useTranslations("mlService.details.evaluate");

  if (running) {
    return (
      <div className="flex items-center gap-3 rounded-md border border-gray-200 bg-gray-50/80 px-4 py-5 dark:border-gray-800 dark:bg-gray-900/40">
        <span className="size-5 shrink-0 animate-spin rounded-full border-2 border-brand-500 border-t-transparent motion-reduce:animate-none" />
        <p className="text-sm font-medium text-brand-emphasis">{t("result.processing")}</p>
      </div>
    );
  }

  if (!result) {
    return (
      <div className="rounded-md border border-gray-200 bg-gray-50/50 px-4 py-5 dark:border-gray-800 dark:bg-gray-900/25">
        <p className="text-sm text-muted-foreground-sm">{taskEmptyHint ?? t("result.empty")}</p>
      </div>
    );
  }

  const statusBadge =
    result.isMatch === undefined ? null : result.isMatch ? (
      <Badge variant="light" color="success" size="sm">
        {t("result.match")}
      </Badge>
    ) : (
      <Badge variant="light" color="warning" size="sm">
        {t("result.mismatch")}
      </Badge>
    );

  return (
    <div
      className={cn(
        "space-y-4 rounded-md border border-gray-200 bg-white p-4 transition-opacity duration-200 motion-reduce:transition-none dark:border-gray-800 dark:bg-gray-900/20",
        "opacity-100",
      )}
    >
      {result.task === "fraud-detection" ? (
        <dl className="grid gap-x-4 gap-y-3 text-sm sm:grid-cols-2">
          <Metric label={t("result.riskScore")} value={`${result.fraudRiskPercent?.toFixed(1)}%`} />
          <Metric
            label={t("result.riskCategory")}
            value={t(`result.riskLevels.${result.fraudRiskCategory ?? "low"}`)}
          />
          <Metric label={t("result.predicted")} value={result.predictedLabel ?? "—"} />
          <Metric label={t("result.expected")} value={result.expectedLabel ?? "—"} />
        </dl>
      ) : result.task === "text-generation" ? (
        <div className="space-y-3 text-sm">
          <TextBlock label={t("result.prompt")} value={result.llmPrompt} />
          <TextBlock label={t("result.baseModel")} value={result.baseModelResponse} />
          <TextBlock
            label={t("result.fineTunedModel")}
            value={result.fineTunedResponse}
            highlight
          />
        </div>
      ) : (
        <dl className="grid gap-x-4 gap-y-3 text-sm sm:grid-cols-2">
          <Metric label={t("result.predicted")} value={result.predictedLabel ?? "—"} />
          <Metric
            label={t("result.confidence")}
            value={result.confidence !== undefined ? `${result.confidence.toFixed(1)}%` : "—"}
          />
          <Metric label={t("result.expected")} value={result.expectedLabel ?? "—"} />
          <div>
            <dt className="text-muted-foreground-xs">{t("result.status")}</dt>
            <dd className="mt-0.5">{statusBadge}</dd>
          </div>
        </dl>
      )}

      {result.classScores?.length ? (
        <div>
          <p className="mb-2 text-xs font-semibold text-brand-emphasis">
            {t("result.probabilityBreakdown")}
          </p>
          <ClassProbabilityBars scores={result.classScores} />
        </div>
      ) : null}

      {result.fraudExplanation ? (
        <p className="text-sm text-muted-foreground-sm">{result.fraudExplanation}</p>
      ) : null}

      <dl className="grid gap-2 border-t border-gray-200 pt-3 text-xs sm:grid-cols-2 dark:border-gray-800">
        <Metric label={t("result.artifact")} value={result.artifactName} />
        <Metric label={t("result.timestamp")} value={new Date(result.evaluatedAt).toLocaleString()} />
      </dl>

      <Collapsible defaultOpen={false}>
        <CollapsibleTrigger className="flex w-full items-center gap-2 text-start text-xs font-medium text-brand-emphasis">
          <ChevronDownIcon className="size-3.5 shrink-0" />
          {t("result.modelInformation")}
        </CollapsibleTrigger>
        <CollapsibleContent className="pt-2 text-xs text-muted-foreground-sm">
          <ul className="space-y-1">
            <li>
              {t("result.artifact")}: {result.artifactName}
            </li>
            <li>
              {t("result.taskType")}: {result.task}
            </li>
            <li>
              {t("result.testAssetId")}: {result.sampleId}
            </li>
            <li>
              {t("result.timestamp")}: {new Date(result.evaluatedAt).toLocaleString()}
            </li>
          </ul>
        </CollapsibleContent>
      </Collapsible>

      <p className="border-t border-gray-200 pt-3 text-xs leading-relaxed text-muted-foreground-sm dark:border-gray-800">
        {t("result.previewDisclaimer")}
      </p>
    </div>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-muted-foreground-xs">{label}</dt>
      <dd className="mt-0.5 font-medium text-gray-800 dark:text-white/90">{value}</dd>
    </div>
  );
}

function TextBlock({
  label,
  value,
  highlight,
}: {
  label: string;
  value?: string;
  highlight?: boolean;
}) {
  return (
    <div>
      <p className="text-muted-foreground-xs mb-1">{label}</p>
      <p
        className={cn(
          "rounded-md p-3 text-sm leading-relaxed",
          highlight
            ? "border border-brand-200 bg-brand-50/40 dark:border-brand-500/30 dark:bg-brand-500/10"
            : "border border-gray-200 dark:border-gray-700",
        )}
      >
        {value}
      </p>
    </div>
  );
}