"use client";

import { appCompactOutlineButtonClass } from "@/components/common/app-button-classes";
import { Button } from "@/components/ui/button";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import type { EvaluateAvailability } from "../../lib/evaluation-types";
import type { MlJobRecord } from "../../mock/types";

interface EvaluateAvailabilityProps {
  job: MlJobRecord;
  availability: EvaluateAvailability;
  onNavigateTab: (tab: "metrics" | "logs") => void;
}

export default function EvaluateAvailabilityPanel({
  job,
  availability,
  onNavigateTab,
}: EvaluateAvailabilityProps) {
  const t = useTranslations("mlService.details.evaluate.states");

  if (availability.kind === "running") {
    return (
      <StateCard
        title={t("runningTitle")}
        body={t("runningBody")}
        actions={
          <>
            <Button type="button" variant="outline" className={appCompactOutlineButtonClass} onClick={() => onNavigateTab("metrics")}>
              {t("viewMetrics")}
            </Button>
            <Button type="button" variant="outline" className={appCompactOutlineButtonClass} onClick={() => onNavigateTab("logs")}>
              {t("viewLogs")}
            </Button>
          </>
        }
      />
    );
  }

  if (availability.kind === "pending") {
    return (
      <StateCard
        title={t("pendingTitle")}
        body={
          availability.reason === "preparing"
            ? t("preparingBody")
            : t("queuedBody")
        }
      />
    );
  }

  if (availability.kind === "failed") {
    return (
      <StateCard
        title={t("failedTitle")}
        body={
          availability.hasArtifact && availability.artifact
            ? t("failedWithArtifactBody", { artifact: availability.artifact.name })
            : t("failedBody")
        }
        actions={
          <Button type="button" variant="outline" className={appCompactOutlineButtonClass} onClick={() => onNavigateTab("logs")}>
            {t("viewErrorLogs")}
          </Button>
        }
      />
    );
  }

  if (availability.kind === "stopped_without_artifact") {
    return <StateCard title={t("stoppedTitle")} body={t("stoppedBody")} />;
  }

  if (availability.kind === "no_artifact") {
    return <StateCard title={t("noArtifactTitle")} body={t("noArtifactBody")} />;
  }

  if (availability.kind === "unsupported") {
    return <StateCard title={t("unsupportedTitle")} body={t("unsupportedBody")} />;
  }

  if (availability.kind === "ready_dataset_only") {
    return (
      <StateCard
        title={t("datasetOnlyTitle")}
        body={t("datasetOnlyBody")}
        meta={job.name}
      />
    );
  }

  return null;
}

function StateCard({
  title,
  body,
  actions,
  meta,
}: {
  title: string;
  body: string;
  actions?: ReactNode;
  meta?: string;
}) {
  return (
    <div className="rounded-md border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-white/3">
      <h3 className="text-base font-semibold text-brand-emphasis">{title}</h3>
      {meta ? <p className="mt-1 text-xs text-muted-foreground-sm">{meta}</p> : null}
      <p className="mt-2 text-sm text-muted-foreground-sm">{body}</p>
      {actions ? <div className="mt-4 flex flex-wrap gap-2">{actions}</div> : null}
    </div>
  );
}