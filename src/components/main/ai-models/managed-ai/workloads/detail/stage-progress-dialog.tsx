"use client";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Progress } from "@/components/ui/progress-bar";
import { Spinner } from "@/components/ui/spinner";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import type { ManagedAiActiveStage } from "../../lib/find-active-stage";
import { MANAGED_AI_STAGE_MS } from "../../lib/stage-timing";

interface StageProgressDialogProps {
  workloadName: string;
  active: ManagedAiActiveStage | null;
}

export default function StageProgressDialog({
  workloadName,
  active,
}: StageProgressDialogProps) {
  const t = useTranslations("aiModels.managedAi.detail.stageProgress");
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (!active) {
      setProgress(0);
      return;
    }
    const startedAt = Date.now();
    const tick = () => {
      const elapsed = Date.now() - startedAt;
      setProgress(Math.min(96, (elapsed / MANAGED_AI_STAGE_MS) * 100));
    };
    tick();
    const id = window.setInterval(tick, 250);
    return () => window.clearInterval(id);
  }, [active?.kind, active?.scenarioName, active?.status]);

  const open = active !== null;

  const title = !active
    ? ""
    : active.kind === "ingestion"
      ? t("ingestion.title", { scenario: active.scenarioName })
      : active.kind === "deployment"
        ? t("deployment.title", { scenario: active.scenarioName })
        : active.status === "queued"
          ? t("profiling.titleQueued", { scenario: active.scenarioName })
          : t("profiling.titleRunning", { scenario: active.scenarioName });

  const description = !active
    ? ""
    : active.kind === "ingestion"
      ? t("ingestion.description", {
          scenario: active.scenarioName,
          workload: workloadName,
        })
      : active.kind === "deployment"
        ? t("deployment.description", {
            scenario: active.scenarioName,
            workload: workloadName,
          })
        : t("profiling.description", {
            scenario: active.scenarioName,
            workload: workloadName,
          });

  return (
    <Dialog open={open} onOpenChange={() => undefined}>
      <DialogContent showCloseButton={false} className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2.5">
            <Spinner className="size-5 text-brand-500" />
            {title}
          </DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <div className="space-y-3 pt-1">
          <Progress value={progress} aria-label={t("progressLabel")} />
          <p className="text-muted-foreground-xs">
            {open
              ? t(active.status === "queued" ? "statusQueued" : "statusRunning")
              : null}
          </p>
          <p className="text-muted-foreground-xs">{t("pleaseWait")}</p>
        </div>
      </DialogContent>
    </Dialog>
  );
}