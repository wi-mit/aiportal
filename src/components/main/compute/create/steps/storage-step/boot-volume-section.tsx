"use client";

import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { useTranslations } from "next-intl";
import { Controller, useFormContext } from "react-hook-form";
import { BOOT_VOLUME_MAX_GB, BOOT_VOLUME_MIN_GB } from "../../../catalog/resources";
import type { ComputeInstanceFormValues } from "../../../lib/schema";
import { COMPUTE_WIZARD_FIELD_IDS } from "../../compute-wizard-scroll";

export default function BootVolumeSection() {
  const tStep = useTranslations("compute.wizard.storage");
  const {
    control,
    formState: { errors },
  } = useFormContext<ComputeInstanceFormValues>();

  return (
    <Field
      id={COMPUTE_WIZARD_FIELD_IDS.bootVolumeSizeGb}
      data-invalid={Boolean(errors.bootVolumeSizeGb)}
    >
      <FieldLabel>{tStep("bootVolumeLabel")}</FieldLabel>
      <Controller
        control={control}
        name="bootVolumeSizeGb"
        render={({ field }) => (
          <Input
            type="number"
            min={BOOT_VOLUME_MIN_GB}
            max={BOOT_VOLUME_MAX_GB}
            aria-invalid={Boolean(errors.bootVolumeSizeGb)}
            value={field.value}
            onChange={(e) => field.onChange(Number(e.target.value))}
          />
        )}
      />
      <p className="text-muted-foreground-xs">
        {tStep("bootVolumeHint", {
          min: BOOT_VOLUME_MIN_GB,
          max: BOOT_VOLUME_MAX_GB,
        })}
      </p>
      <FieldError errors={[errors.bootVolumeSizeGb]} />
    </Field>
  );
}