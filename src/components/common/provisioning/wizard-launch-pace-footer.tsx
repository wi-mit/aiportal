"use client";

import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { cn } from "@/utils";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";

interface WizardLaunchPaceFooterProps {
  fastDemoMode: boolean;
  onFastDemoModeChange: (checked: boolean) => void;
  launching: boolean;
  onCancel: () => void;
  onConfirm: () => void;
  cancelLabel: string;
  confirmLabel: ReactNode;
  cancelClassName?: string;
  confirmClassName?: string;
  switchId: string;
  /** When true, footer is used inside a flush (p-0) dialog shell. */
  flushFooter?: boolean;
}

export default function WizardLaunchPaceFooter({
  fastDemoMode,
  onFastDemoModeChange,
  launching,
  onCancel,
  onConfirm,
  cancelLabel,
  confirmLabel,
  cancelClassName,
  confirmClassName,
  switchId,
  flushFooter = false,
}: WizardLaunchPaceFooterProps) {
  const t = useTranslations("common.wizardLaunchDialog");

  return (
    <div
      className={cn(
        "flex flex-col gap-4 border-t border-gray-200 bg-white p-6 pt-4 dark:border-gray-800 dark:bg-surface-elevated-dark",
        flushFooter ? "mt-0" : "-mx-6 -mb-6 mt-2",
      )}
    >
      <div className="flex w-full min-w-0 items-center gap-3 text-start">
        <Switch
          id={switchId}
          size="sm"
          className="shrink-0"
          checked={fastDemoMode}
          onCheckedChange={onFastDemoModeChange}
          disabled={launching}
          aria-describedby={`${switchId}-hint`}
        />
        <label
          htmlFor={switchId}
          className={cn(
            "min-w-0 flex-1 cursor-pointer space-y-0.5 leading-snug",
            launching && "cursor-not-allowed opacity-60",
          )}
        >
          <span className="block text-sm font-medium text-gray-800 dark:text-white/90">
            {t("provisioningPaceLabel")}
          </span>
          <span id={`${switchId}-hint`} className="block text-muted-foreground-xs">
            {fastDemoMode ? t("fastProvisioningHint") : t("standardProvisioningHint")}
          </span>
        </label>
      </div>
      <div className="grid w-full min-w-0 grid-cols-2 gap-2">
        <Button
          type="button"
          className={cn(cancelClassName, "w-full whitespace-nowrap")}
          onClick={onCancel}
          disabled={launching}
        >
          {cancelLabel}
        </Button>
        <Button
          type="button"
          className={cn(confirmClassName, "w-full whitespace-nowrap")}
          onClick={onConfirm}
          disabled={launching}
        >
          {confirmLabel}
        </Button>
      </div>
    </div>
  );
}