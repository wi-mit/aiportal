"use client";

import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/utils";
import { Controller, useFormContext } from "react-hook-form";
import { useTranslations } from "next-intl";
import { useMemo } from "react";
import { listComputeCompartments } from "@/components/main/compute/lib/compartments";
import { idsToSelectItems } from "../../lib/select-items";
import type { FileSystemCreateFormValues } from "../../lib/schema";
import { SNAPSHOT_POLICIES } from "../../catalog/snapshot-policies";
import TagsInlineEditor from "../../shared/tags-inline-editor";
import FileSystemWizardStepIntro from "../file-system-wizard-step-intro";
import ResourceLockField from "../resource-lock-field";

export default function FileSystemInfoStep({
  onExportPathManual,
}: {
  onExportPathManual: () => void;
}) {
  const t = useTranslations("fileSystems.wizard");
  const tStep = useTranslations("fileSystems.wizard.information");
  const {
    register,
    control,
    watch,
    setValue,
    formState: { errors },
  } = useFormContext<FileSystemCreateFormValues>();
  const compartments = listComputeCompartments();
  const compartmentItems = useMemo(
    () => idsToSelectItems(compartments.map((c) => ({ id: c.id, label: c.label }))),
    [compartments],
  );
  const snapshotItems = useMemo(
    () => idsToSelectItems(SNAPSHOT_POLICIES.map((p) => ({ id: p.id, label: p.name }))),
    [],
  );
  const snapshotOn = watch("snapshotPolicyEnabled");

  return (
    <div className="flex max-w-3xl flex-col gap-5">
      <FileSystemWizardStepIntro title={tStep("title")} subtitle={tStep("subtitle")} />
      <div className="space-y-4">
        <Field id="fs-name" data-invalid={Boolean(errors.name)}>
          <FieldLabel>{t("fileSystemName")}</FieldLabel>
          <Input
            placeholder={tStep("namePlaceholder")}
            {...register("name", {
              onBlur: (e) => {
                onExportPathManual();
                const path = watch("exportPath");
                if (path === "/" || !path) {
                  const slug = e.target.value
                    .trim()
                    .toLowerCase()
                    .replace(/[^a-z0-9-]/g, "-");
                  if (slug) {
                    setValue("exportPath", `/${slug.replace(/^-|-$/g, "")}`);
                  }
                }
              },
            })}
          />
          <FieldError errors={[errors.name]} />
        </Field>

        <Field data-invalid={Boolean(errors.compartmentId)}>
          <FieldLabel>{t("compartment")}</FieldLabel>
          <Controller
            control={control}
            name="compartmentId"
            render={({ field }) => (
              <Select
                items={compartmentItems}
                value={field.value}
                onValueChange={(v) => {
                  if (v) {
                    field.onChange(v);
                  }
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder={tStep("compartmentPlaceholder")} />
                </SelectTrigger>
                <SelectContent>
                  {compartmentItems.map((c) => (
                    <SelectItem key={c.value} value={c.value}>
                      {c.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
          <FieldError errors={[errors.compartmentId]} />
        </Field>

        <div className="space-y-2 rounded-lg border border-gray-200 p-4 dark:border-gray-800">
          <p className="font-medium">{t("encryption")}</p>
          <p className="text-muted-foreground-xs">{t("encryptionNote")}</p>
          <div className="grid gap-3 sm:grid-cols-2">
            {[["aiportal", t("aiportalManaged")], ["customer", t("customerManaged")]].map(([key, title]) => (
              <div
                key={key}
                className={cn(
                  "cursor-not-allowed rounded-lg border border-gray-200 p-3 opacity-50 dark:border-gray-800",
                )}
                aria-disabled
              >
                <p className="text-sm font-medium">{title}</p>
                <p className="text-muted-foreground-xs">{t("encryptionCardHint")}</p>
              </div>
            ))}
          </div>
          <p className="text-xs text-muted-foreground-sm">{t("encryptionEarlyAccess")}</p>
          <p className="text-xs font-medium text-brand-emphasis">{t("platformEncryptionPolicy")}</p>
        </div>

        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="font-medium">{t("snapshotPolicy")}</p>
            <p className="text-muted-foreground-xs">{t("snapshotPolicyHint")}</p>
          </div>
          <Controller
            control={control}
            name="snapshotPolicyEnabled"
            render={({ field }) => (
              <Switch checked={field.value} onCheckedChange={field.onChange} />
            )}
          />
        </div>
        {snapshotOn ? (
          <Controller
            control={control}
            name="snapshotPolicyId"
            render={({ field }) => (
              <Select
                items={snapshotItems}
                value={field.value ?? ""}
                onValueChange={(v) => v && field.onChange(v)}
              >
                <SelectTrigger>
                  <SelectValue placeholder={t("selectSnapshotPolicy")} />
                </SelectTrigger>
                <SelectContent>
                  {snapshotItems.map((p) => (
                    <SelectItem key={p.value} value={p.value}>
                      {p.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
        ) : null}

        <TagsInlineEditor fieldName="tags" />
        <ResourceLockField name="resourceLock" />
      </div>
    </div>
  );
}