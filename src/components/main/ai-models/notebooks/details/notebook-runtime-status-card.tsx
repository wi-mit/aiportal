"use client";

import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { useTranslations } from "next-intl";
import { JUPYTER_DEMO_RUNTIME_DESCRIPTOR, type JupyterRuntimeStatus } from "../lib/jupyter-demo";
import DetailLabelValueList from "./detail-label-value-list";
import type { NotebookRecord } from "../mock/types";

interface NotebookRuntimeStatusCardProps {
  notebook: NotebookRecord;
  linked: boolean;
  runtimeStatus: JupyterRuntimeStatus;
  lifecycleRunning: boolean;
  checking: boolean;
  requestedGpu: boolean;
  onCheckConnection?: () => void;
  onRetry?: () => void;
}

export default function NotebookRuntimeStatusCard({
  notebook,
  linked,
  runtimeStatus,
  lifecycleRunning,
  checking,
  requestedGpu,
  onCheckConnection,
  onRetry,
}: NotebookRuntimeStatusCardProps) {
  const t = useTranslations("aiModels.notebooks.details.runtimeStatus");
  const tLifecycle = useTranslations("aiModels.notebooks.details.lifecycleStatus");
  const tJupyter = useTranslations("aiModels.notebooks.details.jupyterStatus");

  const jupyterKey = !linked
    ? "not_connected"
    : lifecycleRunning
      ? runtimeStatus
      : "unavailable";

  const showGpuNote = requestedGpu && linked && JUPYTER_DEMO_RUNTIME_DESCRIPTOR.gpuConnected === false;

  const showConnectionActions =
    linked &&
    lifecycleRunning &&
    runtimeStatus !== "ready" &&
    !checking;

  return (
    <section className="rounded-md border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/3">
      <div className="border-b border-gray-100 px-4 py-3 dark:border-gray-800">
        <h2 className="text-sm font-semibold text-brand-emphasis">{t("title")}</h2>
      </div>
      <div className="px-4 py-4">
        <DetailLabelValueList
          rows={[
            {
              label: t("lifecycle"),
              value: tLifecycle(notebook.status),
            },
            {
              label: t("jupyter"),
              value: tJupyter(jupyterKey),
            },
            {
              label: t("execution"),
              value: linked ? t("executionLocalDemo") : t("executionNone"),
            },
            {
              label: t("actualGpu"),
              value: linked
                ? JUPYTER_DEMO_RUNTIME_DESCRIPTOR.gpuConnected
                  ? t("gpuConnected")
                  : t("gpuNotConnected")
                : t("gpuUnknown"),
            },
          ]}
        />
        {showGpuNote ? (
          <p className="mt-3 text-muted-foreground-xs text-xs">{t("gpuMismatchNote")}</p>
        ) : null}
        {checking ? (
          <div className="mt-3 flex items-center gap-2 text-sm text-muted-foreground-sm">
            <Spinner className="size-4" />
            {tJupyter("checking")}
          </div>
        ) : null}
        {showConnectionActions ? (
          <div className="mt-3 flex flex-wrap gap-2">
            {onCheckConnection ? (
              <Button type="button" variant="outline" size="sm" onClick={onCheckConnection}>
                {t("checkConnection")}
              </Button>
            ) : null}
            {onRetry ? (
              <Button type="button" variant="outline" size="sm" onClick={onRetry}>
                {t("retryConnection")}
              </Button>
            ) : null}
          </div>
        ) : null}
      </div>
    </section>
  );
}