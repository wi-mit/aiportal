"use client";

import { appOutlineButtonClass } from "@/components/common/app-button-classes";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { BrainIcon, ChevronDownIcon } from "@/icons";
import { cn } from "@/utils";
import { useTranslations } from "next-intl";
import { useCallback, useState } from "react";
import type { InferenceConnectionStatus, TextClassificationInferenceResult } from "../../lib/inference-types";

interface TextClassificationResultPanelProps {
  result: TextClassificationInferenceResult | null;
  connectionStatus: InferenceConnectionStatus;
  runError: string | null;
}

function inferenceStatusBadgeKey(
  connectionStatus: InferenceConnectionStatus,
  result: TextClassificationInferenceResult | null,
): "notRun" | "processing" | "completed" | "failed" {
  if (connectionStatus === "processing") {
    return "processing";
  }
  if (result?.status === "failed") {
    return "failed";
  }
  if (result?.status === "completed") {
    return "completed";
  }
  return "notRun";
}

function PanelHeader({
  title,
  badgeKey,
  t,
  tb,
}: {
  title: string;
  badgeKey: ReturnType<typeof inferenceStatusBadgeKey>;
  t: ReturnType<typeof useTranslations>;
  tb: ReturnType<typeof useTranslations>;
}) {
  const badgeLabel =
    badgeKey === "notRun"
      ? t("badgeNotRun")
      : badgeKey === "processing"
        ? tb("processing")
        : badgeKey === "completed"
          ? tb("completed")
          : tb("failed");

  const badgeColor =
    badgeKey === "completed" ? "success" : badgeKey === "failed" ? "error" : "light";

  return (
    <div className="mb-3 flex items-center justify-between gap-2">
      <h3 className="text-sm font-semibold text-brand-emphasis">{title}</h3>
      <Badge variant="light" color={badgeColor} size="sm">
        {badgeLabel}
      </Badge>
    </div>
  );
}

function PlaceholderMeta({ t }: { t: ReturnType<typeof useTranslations> }) {
  const dash = t("placeholderDash");
  return (
    <dl className="mt-4 grid gap-2 border-t border-gray-200 pt-3 text-xs dark:border-gray-800">
      <Meta label={t("predictedCategory")} value={dash} />
      <Meta label={t("meta.responseTime")} value={dash} />
      <Meta label={t("meta.requestId")} value={dash} />
    </dl>
  );
}

export default function TextClassificationResultPanel({
  result,
  connectionStatus,
  runError,
}: TextClassificationResultPanelProps) {
  const t = useTranslations("mlService.details.evaluate.inference");
  const tb = useTranslations("mlService.details.evaluate.connection");
  const tw = useTranslations("mlService.details.evaluate.textWorkspace");
  const badgeKey = inferenceStatusBadgeKey(connectionStatus, result);
  const title = tw("responseTitle");

  if (connectionStatus === "processing") {
    return (
      <div>
        <PanelHeader title={title} badgeKey={badgeKey} t={t} tb={tb} />
        <div className="flex items-center gap-3 rounded-md border border-gray-200 bg-gray-50/80 px-4 py-6 dark:border-gray-800 dark:bg-gray-900/40">
          <span className="size-5 shrink-0 animate-spin rounded-full border-2 border-brand-500 border-t-transparent motion-reduce:animate-none" />
          <div>
            <p className="text-sm font-semibold text-brand-emphasis">{t("processingTitle")}</p>
            <p className="text-muted-foreground-sm text-xs">{t("processingBody")}</p>
          </div>
        </div>
      </div>
    );
  }

  if (!result && connectionStatus === "not_connected") {
    return (
      <div>
        <PanelHeader title={title} badgeKey="notRun" t={t} tb={tb} />
        <div className="space-y-3 rounded-md border border-dashed border-gray-300 px-4 py-6 dark:border-gray-700">
          <p className="text-sm font-semibold text-brand-emphasis">{t("notConnectedTitle")}</p>
          <p className="text-muted-foreground-sm text-sm">{t("notConnectedBody")}</p>
        </div>
      </div>
    );
  }

  if (!result) {
    return (
      <div>
        <PanelHeader title={title} badgeKey={badgeKey} t={t} tb={tb} />
        <div className="rounded-md border border-gray-200 bg-gray-50/60 px-4 py-8 text-center dark:border-gray-800 dark:bg-gray-900/30">
          <BrainIcon className="mx-auto mb-2 size-8 text-brand-500/70 dark:text-brand-300/70" aria-hidden />
          <p className="text-sm font-semibold text-brand-emphasis">{t("emptyTitle")}</p>
          <p className="mt-1 text-muted-foreground-sm text-sm">{t("emptyBody")}</p>
        </div>
        <PlaceholderMeta t={t} />
      </div>
    );
  }

  if (result.status === "failed") {
    return (
      <div>
        <PanelHeader title={title} badgeKey={badgeKey} t={t} tb={tb} />
        <div className="space-y-3 rounded-md border border-brand-magenta-200 bg-brand-magenta-50/30 px-4 py-5 dark:border-brand-magenta-500/40 dark:bg-brand-magenta-500/10">
          <p className="text-sm font-semibold text-brand-magenta-700 dark:text-brand-magenta-300">
            {t("failedTitle")}
          </p>
          <p className="text-sm text-muted-foreground-sm">
            {result.errorMessage ?? runError ?? t("failedGeneric")}
          </p>
        </div>
      </div>
    );
  }

  const showComparison = Boolean(result.expectedCategory);
  const isMatch =
    showComparison &&
    result.expectedCategory?.toLowerCase() === result.predictedCategory.toLowerCase();

  return (
    <div className="space-y-4">
      <PanelHeader title={title} badgeKey={badgeKey} t={t} tb={tb} />
      <div className="space-y-4 rounded-md border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-white/3">
      <div>
        <p className="text-muted-foreground-xs">{t("predictedCategory")}</p>
        <p className="mt-1 text-lg font-semibold text-brand-emphasis">{result.predictedCategory}</p>
      </div>

      {result.explanation ? (
        <div className="space-y-1">
          <p className="text-muted-foreground-xs">{t("explanation")}</p>
          <p className="text-sm leading-relaxed text-gray-800 dark:text-white/90">
            {result.explanation}
          </p>
        </div>
      ) : null}

      {showComparison ? (
        <dl className="grid gap-3 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-muted-foreground-xs">{t("expectedCategory")}</dt>
            <dd className="mt-0.5 font-medium">{result.expectedCategory}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground-xs">{t("comparison")}</dt>
            <dd className="mt-0.5">
              <Badge variant="light" color={isMatch ? "success" : "warning"} size="sm">
                {isMatch ? t("match") : t("mismatch")}
              </Badge>
            </dd>
          </div>
        </dl>
      ) : null}

      <RequestMeta result={result} t={t} />

      <ResponseDetailsCollapsible result={result} t={t} />
      </div>
    </div>
  );
}

function RequestMeta({
  result,
  t,
}: {
  result: TextClassificationInferenceResult;
  t: ReturnType<typeof useTranslations>;
}) {
  return (
    <dl className="grid gap-2 border-t border-gray-200 pt-3 text-xs sm:grid-cols-2 dark:border-gray-800">
      <Meta label={t("meta.modelId")} value={result.modelId} />
      <Meta
        label={t("meta.modelSource")}
        value={t(`modelSource.${result.modelSource}`)}
      />
      <Meta label={t("meta.artifact")} value={result.artifactName} />
      <Meta label={t("meta.responseTime")} value={`${result.responseTimeMs} ms`} />
      <Meta label={t("meta.requestId")} value={result.requestId} />
      <Meta label={t("meta.timestamp")} value={new Date(result.evaluatedAt).toLocaleString()} />
      <Meta label={t("meta.status")} value={t("meta.statusCompleted")} />
      {result.usage ? (
        <Meta
          label={t("meta.tokens")}
          value={`${result.usage.totalTokens} (${result.usage.inputTokens} in / ${result.usage.outputTokens} out)`}
        />
      ) : null}
    </dl>
  );
}

function Meta({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0">
      <dt className="text-muted-foreground-xs">{label}</dt>
      <dd className="mt-0.5 truncate font-medium text-gray-800 dark:text-white/90">{value}</dd>
    </div>
  );
}

function ResponseDetailsCollapsible({
  result,
  t,
}: {
  result: TextClassificationInferenceResult;
  t: ReturnType<typeof useTranslations>;
}) {
  const [copied, setCopied] = useState(false);
  const json = JSON.stringify(result.raw ?? { category: result.predictedCategory, explanation: result.explanation }, null, 2);

  const onCopy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(json);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }, [json]);

  return (
    <Collapsible defaultOpen={false}>
      <CollapsibleTrigger className="flex w-full items-center gap-2 text-start text-xs font-medium text-brand-emphasis">
        <ChevronDownIcon className="size-3.5 shrink-0" />
        {t("responseDetails")}
      </CollapsibleTrigger>
      <CollapsibleContent className="space-y-2 pt-2">
        <pre
          className={cn(
            "max-h-48 overflow-auto rounded-md border border-gray-200 bg-gray-50 p-3 text-xs dark:border-gray-800 dark:bg-gray-900/50",
          )}
        >
          {json}
        </pre>
        <Button type="button" variant="outline" size="sm" className={appOutlineButtonClass} onClick={() => void onCopy()}>
          {copied ? t("copied") : t("copyResponse")}
        </Button>
      </CollapsibleContent>
    </Collapsible>
  );
}