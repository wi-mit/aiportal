"use client";

import { FieldLabel } from "@/components/ui/field";
import { cn } from "@/utils";
import { Controller, useFormContext } from "react-hook-form";
import { useTranslations } from "next-intl";
import type { FileSystemCreateFormValues } from "../lib/schema";

const LOCK_MODES = ["none", "delete", "full"] as const;

type ResourceLockFieldName = "resourceLock" | "mountTargetResourceLock";

export default function ResourceLockField({ name }: { name: ResourceLockFieldName }) {
  const t = useTranslations("fileSystems.wizard");
  const { control } = useFormContext<FileSystemCreateFormValues>();

  return (
    <Controller
      control={control}
      name={name}
      render={({ field }) => (
        <div className="space-y-3">
          <div className="space-y-2">
            <p className="font-medium">{t("resourceLocks")}</p>
            <p className="text-muted-foreground-xs">
              {t("resourceLocksDescription")}{" "}
              <a
                href="https://docs.oracle.com/iaas/Content/Resources/Concepts/resourcelocks.htm"
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-brand-emphasis underline-offset-2 hover:underline"
              >
                {t("resourceLocksLearnMore")}
              </a>
            </p>
          </div>
          <FieldLabel className="text-muted-foreground-sm">{t("resourceLocks")}</FieldLabel>
          <div className="grid gap-3 sm:grid-cols-3">
            {LOCK_MODES.map((mode) => {
              const selected = field.value === mode;
              const descriptionKey =
                mode === "delete"
                  ? ("lock.deleteDescription" as const)
                  : mode === "full"
                    ? ("lock.fullDescription" as const)
                    : null;

              return (
                <button
                  key={mode}
                  type="button"
                  onClick={() => field.onChange(mode)}
                  aria-pressed={selected}
                  className={cn(
                    "flex min-h-24 flex-col items-start rounded-lg border p-4 text-start text-sm transition-colors",
                    selected
                      ? "border-brand-500 bg-brand-50 text-brand-emphasis dark:bg-brand-950/30"
                      : "border-gray-200 hover:border-gray-300 dark:border-gray-800 dark:hover:border-gray-700",
                  )}
                >
                  <span className="font-medium text-gray-800 dark:text-white/90">
                    {t(`lock.${mode}`)}
                  </span>
                  {descriptionKey ? (
                    <span className="mt-2 font-normal text-muted-foreground-xs">
                      {t(descriptionKey)}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>
        </div>
      )}
    />
  );
}