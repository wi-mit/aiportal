"use client";

import NetworkAccessMethodCard from "@/components/main/infrastructure/gpu-instances/shared/network-access-method-card";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { BrainIcon, CodeIcon } from "@/icons";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { getNotebookServiceSku } from "../../mock/catalog";
import { useTranslations } from "next-intl";
import { useFormContext } from "react-hook-form";
import NotebookProjectSelector from "../notebook-project-selector";
import NotebookRegionField from "../notebook-region-field";
import { NOTEBOOK_WIZARD_FIELD_IDS } from "../notebook-wizard-scroll";
import type { NotebookFormValues } from "../../lib/schema";

export default function NotebookBasicInformationStep() {
  const t = useTranslations("aiModels.notebooks.wizard.basic");
  const {
    register,
    watch,
    formState: { errors },
  } = useFormContext<NotebookFormValues>();

  const serviceSkuId = watch("serviceSkuId");
  const sku = getNotebookServiceSku(serviceSkuId);

  return (
    <div className="flex max-w-3xl flex-col gap-5">
      <div>
        <h2 className="font-duco text-lg font-semibold text-gray-900 dark:text-white/90">
          {t("title")}
        </h2>
        <p className="mt-1 text-muted-foreground-sm">{t("subtitle")}</p>
      </div>

      <Field
        id={NOTEBOOK_WIZARD_FIELD_IDS.technicalName}
        data-invalid={Boolean(errors.technicalName)}
      >
        <FieldLabel>{t("nameLabel")}</FieldLabel>
        <Input
          {...register("technicalName")}
          placeholder={t("namePlaceholder")}
          autoComplete="off"
        />
        <p className="mt-1 text-xs text-muted-foreground-xs">{t("nameHelp")}</p>
        <FieldError errors={[errors.technicalName]} />
      </Field>

      <div className="grid gap-5 sm:grid-cols-2 sm:items-start">
        <Field
          id={NOTEBOOK_WIZARD_FIELD_IDS.project}
          data-invalid={Boolean(errors.projectId)}
        >
          <FieldLabel>{t("workspaceLabel")}</FieldLabel>
          <NotebookProjectSelector />
        </Field>

        <Field id={NOTEBOOK_WIZARD_FIELD_IDS.region}>
          <FieldLabel>{t("regionLabel")}</FieldLabel>
          <NotebookRegionField />
        </Field>
      </div>

      <Field
        id={NOTEBOOK_WIZARD_FIELD_IDS.description}
        data-invalid={Boolean(errors.description)}
      >
        <FieldLabel>{t("descriptionLabel")}</FieldLabel>
        <Textarea rows={3} {...register("description")} placeholder={t("descriptionPlaceholder")} />
      </Field>

      <Field>
        <FieldLabel>{t("serviceOfferingLabel")}</FieldLabel>
        <div className="grid gap-2 sm:grid-cols-2">
          <NetworkAccessMethodCard
            selected
            title={sku?.label ?? t("serviceOfferingDefault")}
            description={t("offeringNotebookDesc")}
            icon={<CodeIcon className="size-5" aria-hidden />}
            onSelect={() => undefined}
          />
          <NetworkAccessMethodCard
            selected={false}
            disabled
            title={t("offeringMl")}
            description={t("offeringMlDesc")}
            icon={<BrainIcon className="size-5" aria-hidden />}
            onSelect={() => undefined}
          />
        </div>
      </Field>
    </div>
  );
}