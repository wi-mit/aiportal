"use client";

import FieldLabelWithHint from "@/components/common/field-label-with-hint";
import SectionCard from "@/components/common/section-card";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import TagsField from "@/components/main/paas-journeys/components/tags-field";
import { Link } from "@/i18n/navigation";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useProjectsStore } from "@/components/main/ai-models/projects/hooks/use-projects-store";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { useFormContext } from "react-hook-form";
import { slugFromDisplayName } from "../../../lib/customer-model-adapters";
import type { DeploymentWizardSchema } from "../../lib/schema";
import PrincipalPickerField from "@/components/main/paas-journeys/components/principal-picker-field";
import { deploymentWizardNestedSectionCardClassName } from "../deployment-wizard-section";

export default function DeploymentDetailsStep() {
  const t = useTranslations("aiModels.deployments.wizard.detailsForm");
  const {
    register,
    setValue,
    watch,
    formState: { errors },
  } = useFormContext<DeploymentWizardSchema>();
  const { projects } = useProjectsStore();
  const displayName = watch("displayName");
  const [showHfToken, setShowHfToken] = useState(false);
  const [endpointTouched, setEndpointTouched] = useState(false);
  const workspaceItems = projects
    .filter((p) => p.status === "active")
    .map((p) => ({ value: p.id, label: p.workspaceName }));

  useEffect(() => {
    if (displayName) {
      const slug = slugFromDisplayName(displayName);
      setValue("deploymentName", slug, { shouldDirty: true });
      setValue("endpointDisplayName", displayName, { shouldDirty: true });
      if (!endpointTouched) {
        setValue("endpointName", slug, { shouldDirty: true });
      }
    }
  }, [displayName, endpointTouched, setValue]);

  return (
    <div className="space-y-4">
      <SectionCard
        title={t("sectionBasics")}
        compact
        className={deploymentWizardNestedSectionCardClassName}
      >
        <div className="space-y-4">
          <Field className="min-w-0">
            <FieldLabelWithHint label={t("name")} hint={t("nameHint")} required />
            <Input
              {...register("displayName")}
              placeholder={t("namePlaceholder")}
              aria-invalid={Boolean(errors.displayName)}
            />
            {errors.displayName ? <FieldError>{t("nameError")}</FieldError> : null}
          </Field>
          <Field className="min-w-0">
            <FieldLabelWithHint label={t("endpointName")} hint={t("endpointNameHint")} required />
            <Input
              {...register("endpointName", {
                onChange: () => setEndpointTouched(true),
              })}
              placeholder="my-endpoint"
              aria-invalid={Boolean(errors.endpointName)}
            />
            {errors.endpointName ? <FieldError>{t("endpointNameError")}</FieldError> : null}
          </Field>
          <Field className="min-w-0">
            <FieldLabel>{t("description")}</FieldLabel>
            <Textarea
              {...register("description")}
              rows={3}
              placeholder={t("descriptionPlaceholder")}
            />
          </Field>
          <Field className="min-w-0">
            <FieldLabelWithHint label={t("workspace")} hint={t("workspaceHint")} required />
            <Select
              items={workspaceItems}
              value={watch("workspaceId")}
              onValueChange={(v) => {
                if (!v) return;
                setValue("workspaceId", v, { shouldValidate: true });
                const project = projects.find((p) => p.id === v);
                if (project) {
                  setValue("projectId", project.parentProjectRef, { shouldDirty: true });
                }
              }}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder={t("workspacePlaceholder")} />
              </SelectTrigger>
              <SelectContent>
                {workspaceItems.map((item) => (
                  <SelectItem key={item.value} value={item.value}>
                    <span className="font-medium">{item.label}</span>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.workspaceId ? <FieldError>{t("workspaceError")}</FieldError> : null}
          </Field>
        </div>
      </SectionCard>

      <SectionCard
        title={t("sectionModelAccess")}
        compact
        className={deploymentWizardNestedSectionCardClassName}
      >
        <div className="space-y-3">
          <p className="text-muted-foreground-xs">{t("modelAccessHint")}</p>
          <Field className="min-w-0">
            <div className="flex items-center justify-between gap-2">
              <FieldLabelWithHint label={t("huggingFaceToken")} hint={t("huggingFaceTokenHint")} />
              <button
                type="button"
                className="text-xs font-medium text-brand-500 hover:underline"
                onClick={() => setShowHfToken((v) => !v)}
              >
                {showHfToken ? t("hideToken") : t("showToken")}
              </button>
            </div>
            <Input
              type={showHfToken ? "text" : "password"}
              {...register("huggingFaceToken")}
              placeholder={t("huggingFaceTokenPlaceholder")}
              autoComplete="off"
            />
          </Field>
        </div>
      </SectionCard>

      <SectionCard
        title={t("sectionApiAccess")}
        compact
        className={deploymentWizardNestedSectionCardClassName}
      >
        <p className="mb-3 text-muted-foreground-xs">{t("apiKeyPrincipalsHint")}</p>
        <PrincipalPickerField
          value={watch("apiKeyPrincipals") ?? []}
          onChange={(next) =>
            setValue("apiKeyPrincipals", next, { shouldDirty: true, shouldValidate: true })
          }
        />
        <p className="mt-3 text-muted-foreground-xs">
          {t("apiKeysManageHint")}{" "}
          <Link href="/ai-models/api-keys" className="font-medium text-brand-emphasis hover:underline">
            {t("apiKeysManageLink")}
          </Link>
        </p>
      </SectionCard>

      <SectionCard
        title={t("sectionTags")}
        compact
        className={deploymentWizardNestedSectionCardClassName}
      >
        <TagsField
          id="deployment-tags"
          value={watch("tags") ?? []}
          onChange={(next) => setValue("tags", next, { shouldDirty: true })}
        />
      </SectionCard>
    </div>
  );
}