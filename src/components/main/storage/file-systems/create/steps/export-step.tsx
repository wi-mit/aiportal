"use client";

import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Controller, useFormContext } from "react-hook-form";
import { useTranslations } from "next-intl";
import type { FileSystemCreateFormValues } from "../../lib/schema";
import FileSystemWizardStepIntro from "../file-system-wizard-step-intro";

export default function FileSystemExportStep() {
  const t = useTranslations("fileSystems.wizard");
  const tStep = useTranslations("fileSystems.wizard.export");
  const { register } = useFormContext<FileSystemCreateFormValues>();

  return (
    <div className="flex max-w-3xl flex-col gap-5">
      <FileSystemWizardStepIntro title={tStep("title")} subtitle={tStep("subtitle")} />
      <div className="space-y-4">
        <Field>
          <FieldLabel>{t("exportPath")}</FieldLabel>
          <Input placeholder={tStep("pathPlaceholder")} {...register("exportPath")} />
        </Field>
        <ExportToggleRow
          label={t("secureExport")}
          hint={t("secureExportHint")}
          name="secureExportOptions"
          disabledWarning={tStep("secureExportWarning")}
        />
        <ExportToggleRow
          label={t("ldapGroupList")}
          hint={t("ldapGroupListHint")}
          name="useLdapForGroupList"
          disabledHint={t("ldapDisabled")}
        />
      </div>
    </div>
  );
}

function ExportToggleRow({
  label,
  hint,
  name,
  disabledHint,
  disabledWarning,
}: {
  label: string;
  hint: string;
  name: "secureExportOptions" | "useLdapForGroupList";
  disabledHint?: string;
  disabledWarning?: string;
}) {
  const { control, watch } = useFormContext<FileSystemCreateFormValues>();
  const ldapDisabled = name === "useLdapForGroupList";
  return (
    <div className="flex items-start justify-between gap-4 rounded-lg border border-gray-200 p-3 dark:border-gray-800">
      <div>
        <p className="font-medium">{label}</p>
        <p className="text-muted-foreground-xs">{hint}</p>
        {ldapDisabled && disabledHint ? (
          <p className="text-muted-foreground-xs">{disabledHint}</p>
        ) : null}
        {name === "secureExportOptions" &&
        !watch("secureExportOptions") &&
        disabledWarning ? (
          <p className="text-xs text-brand-magenta-600">{disabledWarning}</p>
        ) : null}
      </div>
      <Controller
        control={control}
        name={name}
        render={({ field }) => (
          <Switch
            checked={field.value}
            onCheckedChange={field.onChange}
            disabled={ldapDisabled}
          />
        )}
      />
    </div>
  );
}