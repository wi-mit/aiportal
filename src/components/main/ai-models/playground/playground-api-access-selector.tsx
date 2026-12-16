"use client";

import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
} from "@/components/ui/select";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { InfoIcon } from "@/icons";
import { cn } from "@/utils";
import { useTranslations } from "next-intl";
import { useMemo } from "react";
import { useAiDeploymentsStore } from "../deployments/hooks/use-ai-deployments-store";
import type { AiModel } from "../mock/types";

export const PLAYGROUND_DEMO_API_KEY = "__demo__";

interface PlaygroundApiAccessSelectorProps {
  model: AiModel;
  value: string;
  onChange: (keyId: string) => void;
  onManage?: () => void;
  compact?: boolean;
  className?: string;
}

function resolveSelectionLabel(
  value: string,
  demoLabel: string,
  keys: { id: string; name: string }[],
): string {
  if (value === PLAYGROUND_DEMO_API_KEY) {
    return demoLabel;
  }
  return keys.find((k) => k.id === value)?.name ?? demoLabel;
}

export default function PlaygroundApiAccessSelector({
  model,
  value,
  onChange,
  onManage,
  compact,
  className,
}: PlaygroundApiAccessSelectorProps) {
  const t = useTranslations("aiModels.playground.apiAccess");
  const { apiKeys, hydrated } = useAiDeploymentsStore();

  const eligible = useMemo(() => {
    if (!hydrated) {
      return [];
    }
    return apiKeys.filter((key) => {
      if (key.status !== "active") {
        return false;
      }
      if (key.allowedModelIds.length === 0) {
        return true;
      }
      return key.allowedModelIds.includes(model.id);
    });
  }, [apiKeys, hydrated, model.id]);

  const hasEligible = eligible.length > 0;
  const displayLabel = resolveSelectionLabel(value, t("demoMode"), eligible);

  return (
    <div className={cn(compact ? "min-w-0" : "space-y-2", className)}>
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-1.5">
          <Label className="text-xs font-medium text-gray-700 dark:text-gray-200">
            {t("label")}
          </Label>
          {value === PLAYGROUND_DEMO_API_KEY ? (
            <Tooltip>
              <TooltipTrigger
                type="button"
                className="inline-flex size-6 shrink-0 items-center justify-center rounded-full text-brand-500 hover:bg-brand-50 dark:hover:bg-brand-500/10"
                aria-label={t("demoHint")}
              >
                <InfoIcon className="size-3.5" />
              </TooltipTrigger>
              <TooltipContent side="top" className="max-w-xs text-start">
                {t("demoHint")}
              </TooltipContent>
            </Tooltip>
          ) : null}
        </div>
        <button
          type="button"
          onClick={onManage}
          className="shrink-0 text-xs font-medium text-brand-500 hover:underline"
        >
          {t("manage")}
        </button>
      </div>
      <Select value={value} onValueChange={(v) => v && onChange(v)}>
        <SelectTrigger className="h-9 w-full min-w-0 text-sm">
          <span className="truncate">{displayLabel}</span>
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={PLAYGROUND_DEMO_API_KEY}>{t("demoMode")}</SelectItem>
          {eligible.map((key) => (
            <SelectItem key={key.id} value={key.id}>
              {key.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {!hasEligible ? (
        <p className="text-muted-foreground-xs">{t("noKey")}</p>
      ) : null}
    </div>
  );
}