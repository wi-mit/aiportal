"use client";

import { CheckCircleIcon } from "@/icons";
import { cn } from "@/utils";
import { useTranslations } from "next-intl";
import type { NotebookEnvironmentTemplate } from "../mock/types";

interface EnvironmentCardProps {
  environment: NotebookEnvironmentTemplate;
  selected: boolean;
  disabled?: boolean;
  onSelect: () => void;
  layout?: "grid" | "list";
}

export default function EnvironmentCard({
  environment,
  selected,
  disabled,
  onSelect,
  layout = "grid",
}: EnvironmentCardProps) {
  const t = useTranslations("aiModels.notebooks.wizard.environment");
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onSelect}
      className={cn(
        "relative rounded-md border px-4 py-4 text-start transition-colors",
        layout === "list" && "w-full",
        selected && "border-brand-500 bg-brand-50/50 dark:bg-brand-500/10",
        !selected &&
          !disabled &&
          "border-gray-200 hover:border-gray-300 dark:border-gray-800",
        disabled && "cursor-not-allowed opacity-50",
      )}
    >
      {selected ? (
        <CheckCircleIcon className="absolute end-3 top-3 size-5 text-brand-500" />
      ) : null}
      <p className="font-semibold text-gray-900 dark:text-white/90">{environment.name}</p>
      <p className="text-xs font-medium text-brand-emphasis">{environment.subtitle}</p>
      <p className="mt-2 text-sm text-muted-foreground-sm">{environment.description}</p>
      <p className="mt-2 text-xs text-muted-foreground-xs">
        Python {environment.pythonVersion}
        {environment.frameworkVersion ? ` · ${environment.frameworkVersion}` : ""}
        {environment.jupyterLab ? ` · ${t("jupyterLab")}` : ""}
      </p>
    </button>
  );
}