"use client";

import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { useTranslations } from "next-intl";
import { useFormContext } from "react-hook-form";
import ComputeAvailabilityDomainField from "../compute-availability-domain-field";
import ComputeBasicAdvancedOptions from "../compute-basic-advanced-options";
import ComputeCompartmentSelector from "../compute-compartment-selector";
import ComputeWizardStepIntro from "../compute-wizard-step-intro";
import type { ComputeInstanceFormValues } from "../../lib/schema";
import { COMPUTE_WIZARD_FIELD_IDS } from "../compute-wizard-scroll";

export default function ComputeBasicStep() {
  const t = useTranslations("compute.wizard.basic");
  const {
    register,
    formState: { errors },
  } = useFormContext<ComputeInstanceFormValues>();

  return (
    <div className="flex max-w-3xl flex-col gap-5">
      <ComputeWizardStepIntro title={t("title")} subtitle={t("subtitle")} />

      <Field
        id={COMPUTE_WIZARD_FIELD_IDS.instanceName}
        data-invalid={Boolean(errors.instanceName)}
      >
        <FieldLabel>{t("nameLabel")}</FieldLabel>
        <Input
          {...register("instanceName")}
          placeholder={t("namePlaceholder")}
          autoComplete="off"
        />
        <p className="mt-1 text-xs text-muted-foreground-xs">{t("nameHelp")}</p>
        <FieldError errors={[errors.instanceName]} />
      </Field>

      <Field
        id={COMPUTE_WIZARD_FIELD_IDS.compartmentId}
        data-invalid={Boolean(errors.compartmentId)}
      >
        <FieldLabel>{t("compartmentLabel")}</FieldLabel>
        <ComputeCompartmentSelector />
        <FieldError errors={[errors.compartmentId]} />
      </Field>

      <ComputeAvailabilityDomainField />

      <ComputeBasicAdvancedOptions />
    </div>
  );
}