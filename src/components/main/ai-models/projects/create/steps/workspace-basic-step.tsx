"use client";

import FieldLabelWithHint from "@/components/common/field-label-with-hint";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/utils";
import { useTranslations } from "next-intl";
import { useId } from "react";
import { useFormContext } from "react-hook-form";
import type { ProjectFormValues } from "../../lib/schema";

interface WorkspaceBasicStepProps {
  mode: "create" | "edit";
}

export default function WorkspaceBasicStep({ mode }: WorkspaceBasicStepProps) {
  const tForm = useTranslations("aiModels.projects.form");
  const tStep = useTranslations("aiModels.projects.wizard.basic");
  const fieldId = useId();
  const workspaceNameId = `${fieldId}-workspace-name`;
  const displayNameId = `${fieldId}-display-name`;
  const descriptionId = `${fieldId}-description`;

  const {
    register,
    formState: { errors },
  } = useFormContext<ProjectFormValues>();

  return (
    <div className="flex max-w-2xl flex-col gap-5">
      <div>
        <h2 className="font-duco text-lg font-semibold text-gray-900 dark:text-white/90">
          {tStep("title")}
        </h2>
        <p className="mt-1 text-muted-foreground-sm">{tStep("subtitle")}</p>
      </div>

      <Field data-invalid={Boolean(errors.workspaceName)}>
        <FieldLabelWithHint
          htmlFor={workspaceNameId}
          label={tForm("workspaceNameLabel")}
          hint={tForm("workspaceNameHelp")}
          required={mode === "create"}
        />
        <Input
          id={workspaceNameId}
          {...register("workspaceName")}
          readOnly={mode === "edit"}
          placeholder={tForm("workspaceNamePlaceholder")}
          autoComplete="off"
          className={cn(mode === "edit" && "bg-gray-50 dark:bg-gray-800/50")}
        />
        {errors.workspaceName ? (
          <p className="mt-1 text-sm text-brand-magenta-600 dark:text-brand-magenta-400">
            {errors.workspaceName.message}
          </p>
        ) : null}
      </Field>

      <Field>
        <FieldLabelWithHint
          htmlFor={displayNameId}
          label={tForm("displayNameLabel")}
          hint={tForm("displayNameHelp")}
        />
        <Input
          id={displayNameId}
          {...register("displayName")}
          placeholder={tForm("displayNamePlaceholder")}
        />
      </Field>

      <Field>
        <FieldLabelWithHint
          htmlFor={descriptionId}
          label={tForm("descriptionLabel")}
          hint={tForm("descriptionHelp")}
        />
        <Textarea
          id={descriptionId}
          rows={3}
          {...register("description")}
          placeholder={tForm("descriptionPlaceholder")}
        />
      </Field>
    </div>
  );
}