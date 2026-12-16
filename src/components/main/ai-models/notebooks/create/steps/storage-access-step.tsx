"use client";

import type { ReactNode } from "react";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/utils";
import { useTranslations } from "next-intl";
import { Controller, useFormContext } from "react-hook-form";
import PaasNetworkingFields from "@/components/main/paas-journeys/components/paas-networking-fields";
import PrincipalPickerField from "@/components/main/paas-journeys/components/principal-picker-field";
import TagsField from "@/components/main/paas-journeys/components/tags-field";
import { DEFAULT_SSH_KEYS } from "@/components/main/infrastructure/gpu-instances/mock/catalog";
import { SEED_FILE_SYSTEMS } from "@/components/main/storage/file-systems/mock/seed";
import { NOTEBOOK_STORAGE_OPTIONS } from "../../mock/catalog";
import { IDLE_TIMEOUT_OPTIONS } from "../../mock/types";
import { NOTEBOOK_WIZARD_FIELD_IDS } from "../notebook-wizard-scroll";
import type { NotebookFormValues } from "../../lib/schema";

export default function NotebookStorageAccessStep() {
  const t = useTranslations("aiModels.notebooks.wizard.storage");
  const tAccess = useTranslations("aiModels.notebooks.wizard.storageAccess");
  const { control, watch, setValue } = useFormContext<NotebookFormValues>();
  const customize = watch("storageCustomizeEnabled");
  const autoStop = watch("autoStopEnabled");
  const idleTimeoutMinutes = watch("idleTimeoutMinutes");
  const storageGb = watch("workspaceStorageGb");

  return (
    <div className="flex max-w-2xl flex-col gap-6">
      <div className="flex items-center gap-2">
        <h2 className="font-duco text-lg font-semibold text-gray-900 dark:text-white/90">
          {t("title")}
        </h2>
        <Badge variant="light" color="gray" size="sm">
          {t("optionalBadge")}
        </Badge>
      </div>
      <p className="text-muted-foreground-sm -mt-4 text-sm">{t("subtitle")}</p>

      <div className="rounded-md border border-brand-500/40 bg-brand-50/30 px-4 py-4 dark:bg-brand-500/10">
        <p className="text-sm font-medium text-gray-900 dark:text-white/90">{t("platformDefaultTitle")}</p>
        <p className="text-muted-foreground-sm mt-1 text-sm">{t("platformDefaultBody")}</p>
        <p className="text-muted-foreground-xs mt-2">{t("fixedBootVolume")}</p>
      </div>

      <div
        id={NOTEBOOK_WIZARD_FIELD_IDS.storage}
        className="flex items-center justify-between gap-3 rounded-md border border-gray-200 px-4 py-3 dark:border-gray-800"
      >
        <StorageFieldCopy label={t("customizeToggle")} body={t("customizeHelp")} />
        <Controller
          control={control}
          name="storageCustomizeEnabled"
          render={({ field }) => (
            <Switch
              checked={field.value}
              onCheckedChange={(checked) => {
                field.onChange(checked);
                setValue("storageMode", checked ? "custom" : "platform-default", {
                  shouldValidate: true,
                });
                if (!checked) {
                  setValue("workspaceStorageGb", 50, { shouldValidate: true });
                }
              }}
            />
          )}
        />
      </div>

      {customize ? (
        <StorageSizesSection title={t("sizesTitle")}>
          <div className="mt-3 flex flex-wrap gap-2">
            {NOTEBOOK_STORAGE_OPTIONS.map((option) => (
              <Controller
                key={option.sizeGb}
                control={control}
                name="workspaceStorageGb"
                render={({ field }) => (
                  <button
                    type="button"
                    onClick={() => field.onChange(option.sizeGb)}
                    className={cn(
                      "rounded-md border px-4 py-2 text-sm font-medium",
                      storageGb === option.sizeGb
                        ? "border-brand-500 bg-brand-500 text-white"
                        : "border-gray-200 text-gray-800 dark:border-gray-700 dark:text-gray-100",
                    )}
                  >
                    {option.sizeGb} GB
                  </button>
                )}
              />
            ))}
          </div>
          <p className="text-muted-foreground-xs mt-3 text-xs">{t("optionalNote")}</p>
        </StorageSizesSection>
      ) : null}

      <section
        id={NOTEBOOK_WIZARD_FIELD_IDS.autoStop}
        className="flex flex-col gap-3"
      >
        <h2 className="font-duco text-lg font-semibold text-gray-900 dark:text-white/90">
          {tAccess("autoStopTitle")}
        </h2>
        <div className="flex items-center gap-3">
          <Controller
            control={control}
            name="autoStopEnabled"
            render={({ field }) => (
              <Switch checked={field.value} onCheckedChange={field.onChange} />
            )}
          />
          <span className="text-sm text-gray-800 dark:text-gray-100">
            {tAccess("autoStopToggle")}
          </span>
        </div>
        <p className="text-muted-foreground-xs text-xs">{tAccess("autoStopHelp")}</p>
        {autoStop ? (
          <Select
            items={IDLE_TIMEOUT_OPTIONS.map((minutes) => ({
              value: String(minutes),
              label: tAccess("idleOption", { minutes }),
            }))}
            value={String(idleTimeoutMinutes)}
            onValueChange={(value) => {
              if (value) {
                setValue("idleTimeoutMinutes", Number(value), { shouldValidate: true });
              }
            }}
          >
            <SelectTrigger className="h-11 w-full max-w-xs rounded-md">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {IDLE_TIMEOUT_OPTIONS.map((minutes) => (
                <SelectItem key={minutes} value={String(minutes)}>
                  {tAccess("idleOption", { minutes })}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        ) : null}
      </section>

      <section
        id={NOTEBOOK_WIZARD_FIELD_IDS.fileShare}
        className="flex flex-col gap-3 rounded-md border border-gray-200 bg-white px-4 py-4 dark:border-gray-800 dark:bg-white/3"
      >
        <h2 className="text-sm font-semibold text-gray-900 dark:text-white/90">{t("fileShareTitle")}</h2>
        <Select
          items={[
            { value: "none", label: t("fileShareNone") },
            ...SEED_FILE_SYSTEMS.map((fs) => ({ value: fs.id, label: fs.name })),
          ]}
          value={watch("fileShareId") || "none"}
          onValueChange={(v) => setValue("fileShareId", v === "none" ? "" : (v ?? ""))}
        >
          <SelectTrigger className="w-full max-w-md">
            <SelectValue placeholder={t("fileSharePlaceholder")} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="none">{t("fileShareNone")}</SelectItem>
            {SEED_FILE_SYSTEMS.map((fs) => (
              <SelectItem key={fs.id} value={fs.id}>
                {fs.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </section>

      <section
        id={NOTEBOOK_WIZARD_FIELD_IDS.sshKeys}
        className="flex flex-col gap-3 rounded-md border border-gray-200 px-4 py-4 dark:border-gray-800"
      >
        <h2 className="text-sm font-semibold text-gray-900 dark:text-white/90">{t("sshKeysTitle")}</h2>
        <div className="flex flex-wrap gap-2">
          {DEFAULT_SSH_KEYS.map((key) => {
            const selected = (watch("sshKeyIds") ?? []).includes(key.id);
            return (
              <button
                key={key.id}
                type="button"
                onClick={() => {
                  const current = watch("sshKeyIds") ?? [];
                  setValue(
                    "sshKeyIds",
                    selected
                      ? current.filter((id) => id !== key.id)
                      : [...current, key.id],
                    { shouldDirty: true },
                  );
                }}
                className={cn(
                  "rounded-md border px-3 py-1.5 text-xs font-medium",
                  selected
                    ? "border-brand-500 bg-brand-50 text-brand-emphasis"
                    : "border-gray-200 dark:border-gray-700",
                )}
              >
                {key.name}
              </button>
            );
          })}
        </div>
      </section>

      <PaasNetworkingFields
        id={NOTEBOOK_WIZARD_FIELD_IDS.networking}
        fqdn={watch("fqdn") ?? ""}
        port={watch("servicePort") ?? 443}
        securityGroupId={watch("securityGroupId") ?? ""}
        onFqdnChange={(v) => setValue("fqdn", v, { shouldDirty: true })}
        onPortChange={(v) => setValue("servicePort", v, { shouldValidate: true })}
        onSecurityGroupChange={(v) => setValue("securityGroupId", v, { shouldDirty: true })}
      />

      <section
        id={NOTEBOOK_WIZARD_FIELD_IDS.access}
        className="rounded-md border border-gray-200 bg-white px-4 py-4 dark:border-gray-800 dark:bg-white/3"
      >
        <h2 className="text-sm font-semibold text-gray-900 dark:text-white/90">{t("accessTitle")}</h2>
        <p className="mt-2 text-sm text-muted-foreground-sm">{t("accessBody")}</p>
        <div className="mt-3">
          <PrincipalPickerField
            value={watch("accessPrincipals") ?? []}
            onChange={(next) => setValue("accessPrincipals", next, { shouldDirty: true })}
          />
        </div>
      </section>

      <section
        id={NOTEBOOK_WIZARD_FIELD_IDS.tags}
        className="flex flex-col gap-3 rounded-md border border-gray-200 bg-white px-4 py-4 dark:border-gray-800 dark:bg-white/3"
      >
        <h2 className="text-sm font-semibold text-gray-900 dark:text-white/90">{t("tagsTitle")}</h2>
        <TagsField
          id="notebook-tags"
          value={watch("tags") ?? []}
          onChange={(next) => setValue("tags", next, { shouldDirty: true })}
        />
      </section>
    </div>
  );
}

function StorageFieldCopy({ label, body }: { label: string; body: string }) {
  return (
    <div>
      <p className="text-sm font-medium text-gray-900 dark:text-white/90">{label}</p>
      <p className="text-muted-foreground-xs mt-0.5 text-xs">{body}</p>
    </div>
  );
}

function StorageSizesSection({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="rounded-md border border-gray-200 px-4 py-4 dark:border-gray-800">
      <h2 className="text-sm font-semibold text-gray-900 dark:text-white/90">{title}</h2>
      {children}
    </section>
  );
}