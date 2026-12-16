"use client";

import { appBrandOutlineButtonClass, appPrimaryButtonClass } from "@/components/common/app-button-classes";
import { Button } from "@/components/ui/button";
import { ExternalLinkIcon } from "@/icons";
import { useTranslations } from "next-intl";
import { JUPYTER_DEMO_RUNTIME_DESCRIPTOR } from "../lib/jupyter-demo";
import type { JupyterRuntimeStatus } from "../lib/jupyter-demo";
import { cn } from "@/utils";
import DetailLabelValueList from "./detail-label-value-list";
import NotebookWorkspaceAccessCard from "./notebook-workspace-access-card";

const accessPanelClass =
  "flex h-full min-h-0 flex-col rounded-md border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/3";

interface NotebookAccessTabContentProps {
  notebookId: string;
  openUrl: string | null;
  linked: boolean;
  runtimeStatus: JupyterRuntimeStatus;
  lifecycleRunning: boolean;
  canOpenJupyter: boolean;
  canShowUrl: boolean;
  accessTokenConfigured: boolean;
  onOpenJupyter: () => void;
  onCheckConnection: () => void;
}

export default function NotebookAccessTabContent({
  notebookId,
  openUrl,
  linked,
  runtimeStatus,
  lifecycleRunning,
  canOpenJupyter,
  canShowUrl,
  accessTokenConfigured,
  onOpenJupyter,
  onCheckConnection,
}: NotebookAccessTabContentProps) {
  const t = useTranslations("aiModels.notebooks.details.accessTab");
  const tJupyter = useTranslations("aiModels.notebooks.details.jupyterStatus");

  const jupyterKey = !linked
    ? "not_connected"
    : lifecycleRunning
      ? runtimeStatus
      : "unavailable";

  const connectionRows = [
    { label: t("authMethod"), value: t("authMethodValue") },
    { label: t("readiness"), value: tJupyter(jupyterKey) },
    { label: t("accessScope"), value: t("accessScopeValue") },
    {
      label: t("runtimeType"),
      value: linked ? JUPYTER_DEMO_RUNTIME_DESCRIPTOR.label : t("runtimeNone"),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="grid gap-4 lg:grid-cols-2 lg:items-stretch">
        <NotebookWorkspaceAccessCard
          notebookId={notebookId}
          openUrl={openUrl}
          canOpen={canOpenJupyter}
          canShowUrl={canShowUrl}
          linked={linked}
          accessTokenConfigured={accessTokenConfigured}
          onOpen={onOpenJupyter}
          className="min-h-full"
        />

        <section className={cn(accessPanelClass)}>
          <div className="shrink-0 border-b border-gray-100 px-4 py-3 dark:border-gray-800">
            <h2 className="text-sm font-semibold text-brand-emphasis">{t("connectionTitle")}</h2>
          </div>
          <div className="min-h-0 flex-1 px-4 py-4">
            <DetailLabelValueList rows={connectionRows} />
          </div>
        </section>
      </div>

      <section className={accessPanelClass}>
        <div className="border-b border-gray-100 px-4 py-3 dark:border-gray-800">
          <h2 className="text-sm font-semibold text-brand-emphasis">{t("securityTitle")}</h2>
        </div>
        <div className="px-4 py-4">
          <DetailLabelValueList
            rows={[
              { label: t("ownership"), value: t("ownershipValue") },
              { label: t("secureAccess"), value: t("secureAccessValue") },
              { label: t("transport"), value: t("transportValue") },
              { label: t("credentials"), value: t("credentialsValue") },
            ]}
          />
        </div>
      </section>

      <div className="flex flex-wrap gap-2">
        {canOpenJupyter ? (
          <Button type="button" className={appPrimaryButtonClass} onClick={onOpenJupyter}>
            <ExternalLinkIcon className="size-4" />
            {t("openJupyterLab")}
          </Button>
        ) : null}
        {linked && lifecycleRunning && runtimeStatus !== "ready" ? (
          <Button type="button" className={appBrandOutlineButtonClass} onClick={onCheckConnection}>
            {t("checkConnection")}
          </Button>
        ) : null}
      </div>
    </div>
  );
}