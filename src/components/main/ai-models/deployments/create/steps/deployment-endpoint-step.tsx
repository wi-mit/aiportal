"use client";

import FieldLabelWithHint from "@/components/common/field-label-with-hint";
import SectionCard from "@/components/common/section-card";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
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
import { deploymentWizardNestedSectionCardClassName } from "../deployment-wizard-section";

export default function DeploymentEndpointStep() {
  const t = useTranslations("aiModels.deployments.wizard.detailsForm");
  const {
    register,
    setValue,
    watch,
    formState: { errors },
  } = useFormContext<DeploymentWizardSchema>();
  const { projects } = useProjectsStore();
  const [endpointTouched, setEndpointTouched] = useState(false);
  const displayName = watch("displayName");
  const workspaceItems = projects
    .filter((p) => p.status === "active")
    .map((p) => ({ value: p.id, label: p.workspaceName }));

  useEffect(() => {
    if (!displayName || endpointTouched) {
      return;
    }
    const slug = slugFromDisplayName(displayName);
    setValue("deploymentName", slug, { shouldDirty: true });
    setValue("endpointName", slug, { shouldDirty: true });
    setValue("endpointDisplayName", displayName, { shouldDirty: true });
  }, [displayName, endpointTouched, setValue]);

  return (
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
  );
}