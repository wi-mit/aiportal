"use client";

import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import {
  CloudShellIcon,
  EyeIcon,
  ListIcon,
  RegenerateIcon,
} from "@/icons";
import { cn } from "@/utils";
import {
  gpuOutlineActionClass,
  gpuPrimaryActionClass,
} from "../shared/gpu-button-classes";
import { useTranslations } from "next-intl";

type ActionsMode = "provisioning" | "success" | "failed";

interface ProvisioningActionsBarProps {
  instanceId: string;
  mode: ActionsMode;
  onRetry?: () => void;
  showConnect?: boolean;
  statusHint?: string;
  leaveHint?: string;
}

export default function ProvisioningActionsBar({
  instanceId,
  mode,
  onRetry,
  showConnect = false,
  statusHint,
  leaveHint,
}: ProvisioningActionsBarProps) {
  const t = useTranslations("gpuInstances.provisioning");

  return (
    <div className="app-surface-card flex flex-col gap-4 px-4 py-4 sm:px-5 sm:py-5">
      {mode === "provisioning" && (statusHint ?? leaveHint) ? (
        <div className="space-y-1 text-center sm:text-start" role="status">
          {statusHint ? (
            <p className="text-sm font-medium text-brand-emphasis">{statusHint}</p>
          ) : null}
          {leaveHint ? (
            <p className="text-xs text-muted-foreground-xs">{leaveHint}</p>
          ) : null}
        </div>
      ) : null}

      <div
        className={cn(
          "flex flex-col gap-2",
          mode === "success" || mode === "failed"
            ? "sm:flex-row sm:flex-wrap sm:items-center"
            : "w-full",
        )}
      >
        {mode === "failed" && onRetry ? (
          <Button type="button" className={cn(gpuPrimaryActionClass, "w-full sm:w-auto")} onClick={onRetry}>
            <RegenerateIcon className="size-4" />
            {t("retryDemo")}
          </Button>
        ) : null}

        {mode === "success" ? (
          <Link
            href={`/infrastructure/gpu-instances/${instanceId}`}
            className={cn(gpuPrimaryActionClass, "w-full sm:w-auto")}
          >
            <EyeIcon className="size-4" />
            {t("viewInstance")}
          </Link>
        ) : null}

        {mode === "failed" ? (
          <Link
            href={`/infrastructure/gpu-instances/${instanceId}`}
            className={cn(gpuOutlineActionClass, "w-full sm:w-auto")}
          >
            <EyeIcon className="size-4" />
            {t("viewInstanceDetails")}
          </Link>
        ) : null}

        {showConnect && mode === "success" ? (
          <Link
            href={`/infrastructure/gpu-instances/${instanceId}?tab=access`}
            className={cn(gpuOutlineActionClass, "w-full sm:w-auto")}
          >
            <CloudShellIcon className="size-4" />
            {t("connectInstance")}
          </Link>
        ) : null}

        <Link
          href="/infrastructure/gpu-instances"
          className={cn(
            mode === "provisioning"
              ? cn(gpuPrimaryActionClass, "w-full")
              : mode === "failed"
                ? cn(gpuPrimaryActionClass, "w-full sm:w-auto sm:ms-auto")
                : cn(gpuOutlineActionClass, "w-full sm:w-auto sm:ms-auto"),
          )}
        >
          <ListIcon className="size-4" />
          {t("backToList")}
        </Link>
      </div>
    </div>
  );
}