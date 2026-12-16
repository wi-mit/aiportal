"use client";

import { Field, FieldLabel } from "@/components/ui/field";
import { cn } from "@/utils";
import { useTranslations } from "next-intl";
import { useFormContext } from "react-hook-form";
import type { ComputeInstanceFormValues } from "../lib/schema";

export default function ComputeAvailabilityDomainField() {
  const t = useTranslations("compute.wizard.basic");
  const { register } = useFormContext<ComputeInstanceFormValues>();

  return (
    <Field>
      <FieldLabel>{t("availabilityDomainLabel")}</FieldLabel>
      <input type="hidden" {...register("availabilityDomainId")} />
      <div
        className={cn(
          "max-w-md rounded-md border border-brand-500 bg-brand-50/60 px-4 py-3",
          "dark:border-brand-400 dark:bg-brand-500/10",
        )}
        aria-current="true"
      >
        <p className="text-sm font-semibold text-gray-800 dark:text-white/90">
          {t("availabilityDomainShortLabel")}
        </p>
        <p className="mt-0.5 text-xs text-muted-foreground-sm">
          {t("availabilityDomainRegion")}
        </p>
      </div>
    </Field>
  );
}