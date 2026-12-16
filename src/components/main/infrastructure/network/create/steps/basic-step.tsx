"use client";

import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import NetworkAccessMethodCard from "@/components/main/infrastructure/gpu-instances/shared/network-access-method-card";
import { LockIcon } from "@/icons";
import { useTranslations } from "next-intl";
import { useFormContext } from "react-hook-form";
import type { VcnCreateFormValues } from "../../lib/schema";
import VcnCompartmentSelector from "../vcn-compartment-selector";
import VcnWizardStepIntro from "../vcn-wizard-step-intro";

export default function VcnBasicStep() {
  const t = useTranslations("network.wizard.basic");
  const {
    register,
    setValue,
    watch,
    formState: { errors },
  } = useFormContext<VcnCreateFormValues>();

  return (
    <div className="flex max-w-3xl flex-col gap-5">
      <VcnWizardStepIntro title={t("title")} subtitle={t("subtitle")} />
      <Field data-invalid={Boolean(errors.displayName)}>
        <FieldLabel>{t("displayNameLabel")}</FieldLabel>
        <Input
          {...register("displayName", {
            onBlur: (e) => {
              const technical = watch("name");
              if (!technical?.trim() && e.target.value.trim()) {
                const slug = e.target.value
                  .trim()
                  .toLowerCase()
                  .replace(/[^a-z0-9-]/g, "-")
                  .replace(/^-|-$/g, "");
                if (slug) {
                  setValue("name", slug.replace(/-/g, "_"), { shouldDirty: true });
                }
              }
            },
          })}
          placeholder={t("displayNamePlaceholder")}
        />
        <FieldError errors={[errors.displayName]} />
      </Field>
      <Field data-invalid={Boolean(errors.name)}>
        <FieldLabel>{t("nameLabel")}</FieldLabel>
        <Input {...register("name")} placeholder={t("namePlaceholder")} autoComplete="off" />
        <p className="mt-1 text-xs text-muted-foreground-xs">{t("nameHelp")}</p>
        <FieldError errors={[errors.name]} />
      </Field>
      <Field data-invalid={Boolean(errors.compartmentId)}>
        <FieldLabel>{t("compartmentLabel")}</FieldLabel>
        <VcnCompartmentSelector />
        <FieldError errors={[errors.compartmentId]} />
      </Field>
      <Field>
        <FieldLabel>{t("networkingTypeLabel")}</FieldLabel>
        <div className="grid gap-2 sm:grid-cols-2">
          <NetworkAccessMethodCard
            selected
            title={t("networkingTypeVcn")}
            description={t("networkingTypeDescription")}
            icon={<LockIcon className="size-5" aria-hidden />}
            onSelect={() => undefined}
          />
        </div>
        <p className="mt-1 text-xs text-muted-foreground-xs">{t("networkingTypeHint")}</p>
      </Field>
    </div>
  );
}