"use client";

import {
  appBrandOutlineButtonClass,
  appPrimaryButtonClass,
  appCompactOutlineButtonClass,
} from "@/components/common/app-button-classes";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { cn } from "@/utils";
import { useTranslations } from "next-intl";
import type { ModelDeploymentRecord } from "../mock/types";

interface DeploymentActionsCardProps {
  deployment: ModelDeploymentRecord;
  onDeploy: () => void;
  onStart: () => void;
  onStop: () => void;
  onDelete: () => void;
}

export default function DeploymentActionsCard({
  deployment,
  onDeploy,
  onStart,
  onStop,
  onDelete,
}: DeploymentActionsCardProps) {
  const t = useTranslations("aiModels.deployments.details");
  const awaitingApproval = Boolean(deployment.pendingApproval);
  const isRunning = deployment.status === "running";
  const isStopped = deployment.status === "stopped";
  const isProvisioning = deployment.status === "provisioning";
  const isFailed = deployment.status === "failed";
  const showRedeploy = isStopped || isFailed || deployment.status === "cancelled";

  return (
    <section className="rounded-md border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/3">
      <div className="border-b border-gray-100 px-4 py-3 dark:border-gray-800">
        <h2 className="text-sm font-semibold text-brand-emphasis">{t("actionsTitle")}</h2>
      </div>
      <div className="flex flex-col gap-2 px-4 py-4">
        {isProvisioning ? (
          <Link
            href={`/ai-models/deployments/${deployment.id}/provisioning`}
            className={cn(appPrimaryButtonClass, "w-full justify-center")}
          >
            {t("viewProvisioning")}
          </Link>
        ) : showRedeploy ? (
          <Button
            type="button"
            className={cn(appPrimaryButtonClass, "w-full")}
            onClick={onDeploy}
          >
            {t("actionDeploy")}
          </Button>
        ) : null}
        <Link
          href={`/ai-models/deployments/create?model=${encodeURIComponent(deployment.modelId)}`}
          className={cn(appBrandOutlineButtonClass, "w-full justify-center")}
        >
          {t("actionEdit")}
        </Link>
        {isRunning ? (
          <Button
            type="button"
            variant="outline"
            className={appCompactOutlineButtonClass}
            onClick={onStop}
            disabled={awaitingApproval}
          >
            {t("actionStop")}
          </Button>
        ) : null}
        {isStopped ? (
          <Button
            type="button"
            variant="outline"
            className={appCompactOutlineButtonClass}
            onClick={onStart}
          >
            {t("actionStart")}
          </Button>
        ) : null}
        <Button
          type="button"
          variant="outline"
          className={cn(appCompactOutlineButtonClass, "text-brand-magenta-600 dark:text-brand-magenta-400")}
          onClick={onDelete}
          disabled={awaitingApproval}
        >
          {t("delete")}
        </Button>
      </div>
    </section>
  );
}