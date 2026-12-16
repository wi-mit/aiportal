"use client";

import { Button } from "@/components/ui/button";
import KeyValueRow from "@/components/common/key-value-row";
import { PencilIcon } from "@/icons";
import { useTranslations } from "next-intl";
import { Checkbox } from "@/components/ui/checkbox";
import { Controller, useFormContext, useWatch } from "react-hook-form";
import { getCompartmentLabel } from "@/components/main/compute/lib/compartments";
import type { FileSystemCreateFormValues, FileSystemWizardStepId } from "../../lib/schema";
import FileSystemWizardStepIntro from "../file-system-wizard-step-intro";

export type FileSystemReviewEditHandler = (stepId: FileSystemWizardStepId) => void;

export default function FileSystemReviewStep({ onEdit }: { onEdit: FileSystemReviewEditHandler }) {
  const t = useTranslations("fileSystems.wizard");
  const tReview = useTranslations("fileSystems.wizard.review");
  const {
    control,
    formState: { errors },
  } = useFormContext<FileSystemCreateFormValues>();
  const v = useWatch({ control }) as FileSystemCreateFormValues;

  return (
    <div className="flex max-w-3xl flex-col gap-5">
      <FileSystemWizardStepIntro title={tReview("title")} subtitle={tReview("subtitle")} />

      <ReviewSection
        title={tReview("sections.fileSystem")}
        editLabel={tReview("edit")}
        onEdit={() => onEdit("information")}
      >
        <KeyValueRow label={t("fileSystemName")} value={v.name} />
        <KeyValueRow label={t("compartment")} value={getCompartmentLabel(v.compartmentId)} />
        <KeyValueRow label={t("storageSource")} value={t("aiportalStorage")} />
        <KeyValueRow label={t("encryption")} value={t("platformEncryptionPolicy")} />
        <KeyValueRow
          label={t("resourceLocks")}
          value={v.resourceLock ? t(`lock.${v.resourceLock}`) : "—"}
        />
      </ReviewSection>

      <ReviewSection
        title={tReview("sections.export")}
        editLabel={tReview("edit")}
        onEdit={() => onEdit("export")}
      >
        <KeyValueRow label={t("exportPath")} value={v.exportPath} />
        <KeyValueRow
          label={t("secureExport")}
          value={v.secureExportOptions ? t("enabled") : t("disabled")}
        />
        <KeyValueRow
          label={t("ldapGroupList")}
          value={v.useLdapForGroupList ? t("enabled") : t("disabled")}
        />
      </ReviewSection>

      <ReviewSection
        title={tReview("sections.mountTarget")}
        editLabel={tReview("edit")}
        onEdit={() => onEdit("mount_target")}
      >
        <KeyValueRow
          label={t("mountTargetMode")}
          value={v.mountTargetMode === "existing" ? t("existingMountTarget") : t("newMountTarget")}
        />
        {v.mountTargetMode === "new" ? (
          <>
            <KeyValueRow label={t("newMountTargetName")} value={v.newMountTargetName ?? "—"} />
            <KeyValueRow label={t("vcn")} value={v.vcnId ?? "—"} />
            <KeyValueRow label={t("subnet")} value={v.subnetId ?? "—"} />
          </>
        ) : (
          <KeyValueRow label={t("existingMountTarget")} value={v.existingMountTargetId ?? "—"} />
        )}
      </ReviewSection>

      <p className="text-muted-foreground-xs">{t("gpuConnectivityNote")}</p>

      <section className="rounded-lg border border-gray-200 px-3 py-3 dark:border-gray-800">
        <h3 className="text-sm font-semibold text-gray-800 dark:text-white/90">
          {tReview("confirmationTitle")}
        </h3>
        <p className="text-muted-foreground-xs">{tReview("confirmationDescription")}</p>
        <Controller
          control={control}
          name="termsAccepted"
          render={({ field }) => (
            <label className="mt-3 flex cursor-pointer items-start gap-3">
              <Checkbox
                checked={field.value}
                onCheckedChange={(v) => field.onChange(Boolean(v))}
              />
              <span className="text-sm text-gray-600 dark:text-gray-300">{tReview("terms")}</span>
            </label>
          )}
        />
        {errors.termsAccepted?.message ? (
          <p className="mt-2 text-sm text-brand-magenta-500" role="alert">
            {errors.termsAccepted.message}
          </p>
        ) : null}
        <p className="mt-3 text-muted-foreground-xs">{tReview("afterLaunchNote")}</p>
      </section>
    </div>
  );
}

function ReviewSection({
  title,
  children,
  editLabel,
  onEdit,
}: {
  title: string;
  children: React.ReactNode;
  editLabel: string;
  onEdit: () => void;
}) {
  return (
    <div className="rounded-lg border border-gray-200 p-3 dark:border-gray-800">
      <div className="mb-2 flex items-center justify-between gap-2">
        <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground-sm">
          {title}
        </p>
        <Button type="button" variant="ghost" size="sm" className="h-8 gap-1 px-2" onClick={onEdit}>
          <PencilIcon className="size-3.5" aria-hidden />
          {editLabel}
        </Button>
      </div>
      <div className="space-y-1">{children}</div>
    </div>
  );
}