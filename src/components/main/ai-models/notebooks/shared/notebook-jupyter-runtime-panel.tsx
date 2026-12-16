"use client";

import {
  appBrandOutlineButtonClass,
  appPrimaryButtonClass,
} from "@/components/common/app-button-classes";
import { Button } from "@/components/ui/button";
import { ExternalLinkIcon } from "@/icons";
import { cn } from "@/utils";
import { useTranslations } from "next-intl";
import { JUPYTER_DEMO_RUNTIME_DESCRIPTOR, type JupyterRuntimeStatus } from "../lib/jupyter-demo";

interface NotebookJupyterRuntimePanelProps {
  runtimeStatus: JupyterRuntimeStatus;
  linked: boolean;
  lifecycleRunning: boolean;
  onOpen?: () => void;
  onRetry?: () => void;
  onCheckConnection?: () => void;
  checking?: boolean;
  className?: string;
}

export default function NotebookJupyterRuntimePanel({
  runtimeStatus,
  linked,
  lifecycleRunning,
  onOpen,
  onRetry,
  onCheckConnection,
  checking,
  className,
}: NotebookJupyterRuntimePanelProps) {
  const t = useTranslations("aiModels.notebooks.jupyterRuntime");

  const statusKey = !linked
    ? "not_connected"
    : lifecycleRunning
      ? runtimeStatus
      : "unavailable";

  const canOpen =
    linked && lifecycleRunning && runtimeStatus === "ready" && Boolean(onOpen);

  return (
    <section
      className={cn(
        "rounded-md border border-gray-200 bg-white px-4 py-4 dark:border-gray-800 dark:bg-white/3",
        className,
      )}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold text-brand-emphasis">{t("title")}</h2>
          <p className="mt-1 text-xs text-muted-foreground-xs">{t("lifecycleNote")}</p>
        </div>
        <span className="rounded-md border border-gray-200 px-2 py-1 text-xs font-medium text-gray-800 dark:border-gray-700 dark:text-white/90">
          {t(`status.${statusKey}`)}
        </span>
      </div>

      {!linked ? (
        <p className="mt-3 text-sm text-muted-foreground-sm">{t("notLinked")}</p>
      ) : (
        <dl className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-xs text-muted-foreground-xs">{t("runtimeType")}</dt>
            <dd className="font-medium text-gray-900 dark:text-white/90">
              {JUPYTER_DEMO_RUNTIME_DESCRIPTOR.label}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-muted-foreground-xs">{t("execution")}</dt>
            <dd className="font-medium text-gray-900 dark:text-white/90">
              {t("executionReal")}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-muted-foreground-xs">{t("gpu")}</dt>
            <dd className="font-medium text-gray-900 dark:text-white/90">{t("gpuStatus")}</dd>
          </div>
        </dl>
      )}

      {!lifecycleRunning && linked ? (
        <p className="mt-3 text-sm text-muted-foreground-sm">{t("startLifecycleHint")}</p>
      ) : null}

      {linked && runtimeStatus === "ready" && lifecycleRunning ? (
        <>
          <p className="mt-3 text-sm text-gray-800 dark:text-white/90">{t("readyHint")}</p>
          <p className="mt-2 text-xs text-muted-foreground-xs">{t("loginSessionHint")}</p>
        </>
      ) : null}

      {linked && runtimeStatus === "unavailable" && lifecycleRunning ? (
        <p className="mt-3 text-sm text-muted-foreground-sm">{t("unavailable")}</p>
      ) : null}

      {linked && runtimeStatus === "not_configured" ? (
        <p className="mt-3 text-sm text-muted-foreground-sm">{t("notConfigured")}</p>
      ) : null}

      <div className="mt-4 flex flex-wrap gap-2">
        {canOpen ? (
          <Button type="button" className={appPrimaryButtonClass} onClick={onOpen}>
            <ExternalLinkIcon className="size-4" />
            {t("open")}
          </Button>
        ) : null}
        {linked && onRetry ? (
          <Button
            type="button"
            className={appBrandOutlineButtonClass}
            onClick={onRetry}
            disabled={checking}
          >
            {t("retry")}
          </Button>
        ) : null}
        {linked && onCheckConnection ? (
          <Button
            type="button"
            variant="outline"
            className={appBrandOutlineButtonClass}
            onClick={onCheckConnection}
            disabled={checking}
          >
            {t("checkConnection")}
          </Button>
        ) : null}
      </div>

      <p className="mt-4 border-t border-gray-200 pt-3 text-xs text-muted-foreground-xs dark:border-gray-800">
        {t("disclosure")}
      </p>
    </section>
  );
}