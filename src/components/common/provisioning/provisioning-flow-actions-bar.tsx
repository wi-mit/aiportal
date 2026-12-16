"use client";

import {
  appBrandOutlineButtonClass,
  appPrimaryButtonClass,
} from "@/components/common/app-button-classes";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { RegenerateIcon } from "@/icons";
import { cn } from "@/utils";
import type { ReactNode } from "react";

export type ProvisioningFlowActionsMode = "provisioning" | "success" | "failed";

export type ProvisioningFlowAction = {
  href: string;
  label: string;
  primary?: boolean;
  icon?: ReactNode;
  msAuto?: boolean;
};

interface ProvisioningFlowActionsBarProps {
  mode: ProvisioningFlowActionsMode;
  statusHint?: string;
  leaveHint?: string;
  actions: ProvisioningFlowAction[];
  onRetry?: () => void;
  retryLabel?: string;
}

export default function ProvisioningFlowActionsBar({
  mode,
  statusHint,
  leaveHint,
  actions,
  onRetry,
  retryLabel,
}: ProvisioningFlowActionsBarProps) {
  return (
    <div className="app-surface-card flex flex-col gap-4 px-4 py-4 sm:px-5 sm:py-5">
      {mode === "provisioning" && (statusHint ?? leaveHint) ? (
        <div className="space-y-1 text-center sm:text-start" role="status">
          {statusHint ? (
            <p className="text-sm font-medium text-brand-emphasis">{statusHint}</p>
          ) : null}
          {leaveHint ? <p className="text-xs text-muted-foreground-xs">{leaveHint}</p> : null}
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
        {mode === "failed" && onRetry && retryLabel ? (
          <Button
            type="button"
            className={cn(appPrimaryButtonClass, "w-full sm:w-auto")}
            onClick={onRetry}
          >
            <RegenerateIcon className="size-4" />
            {retryLabel}
          </Button>
        ) : null}

        {actions.map((action) => (
          <Link
            key={`${action.href}-${action.label}`}
            href={action.href}
            className={cn(
              action.primary ? appPrimaryButtonClass : appBrandOutlineButtonClass,
              "w-full sm:w-auto",
              action.msAuto && "sm:ms-auto",
            )}
          >
            {action.icon}
            {action.label}
          </Link>
        ))}
      </div>
    </div>
  );
}