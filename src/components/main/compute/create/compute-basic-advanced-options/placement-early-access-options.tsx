"use client";

import { Checkbox } from "@/components/ui/checkbox";
import { useTranslations } from "next-intl";
import { Controller, useFormContext } from "react-hook-form";
import type { ComputeInstanceFormValues } from "../../lib/schema";

export default function PlacementEarlyAccessOptions() {
  const t = useTranslations("compute.wizard.basic");
  const { control, setValue } = useFormContext<ComputeInstanceFormValues>();

  return (
    <fieldset className="space-y-2">
      <legend className="text-sm font-semibold text-gray-800 dark:text-white/90">
        {t("placementPreferencesGroupLabel")}
      </legend>
      <p className="text-xs leading-snug text-muted-foreground-sm">
        {t("placementPreferencesEnableHint")}
      </p>
      <Controller
        control={control}
        name="placementAntiAffinity"
        render={({ field }) => (
          <label className="flex cursor-pointer items-center gap-2.5 pt-1">
            <Checkbox
              id="placement-early-access-anti-affinity"
              checked={field.value}
              onCheckedChange={(checked) => {
                const enabled = checked === true;
                field.onChange(enabled);
                if (enabled) {
                  setValue("placementResident", false, { shouldDirty: true });
                  setValue("placementCoResident", false, { shouldDirty: true });
                }
              }}
            />
            <span className="text-sm font-medium text-gray-800 dark:text-white/90">
              {t("placementOptionAntiAffinity")}
            </span>
          </label>
        )}
      />
    </fieldset>
  );
}