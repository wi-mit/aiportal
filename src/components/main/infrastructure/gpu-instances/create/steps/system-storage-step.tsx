"use client";

import SectionCard from "@/components/common/section-card";
import KeyValueRow from "@/components/common/key-value-row";
import StorageTypeCard from "../../shared/storage-type-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { gpuOutlineActionClass } from "../../shared/gpu-button-classes";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { RadioGroup } from "@/components/ui/radio-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  ChevronDownIcon,
  GearTwoIcon,
  InfoCircleIcon,
  PencilIcon,
  PlusIcon,
  ShieldCheckIcon,
  TrashBinIcon,
} from "@/icons";
import { cn } from "@/utils";
import { Controller, useFieldArray, useFormContext } from "react-hook-form";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { usePrimarySectionCardProps } from "../gpu-wizard-presentation";
import WizardSubsectionHeading from "../wizard-subsection-heading";
import { useGpuWizardNav } from "../gpu-wizard-nav";
import WizardPrerequisiteHint from "../wizard-prerequisite-hint";
import type { GpuInstanceFormSchema } from "../../lib/schema";
import {
  getMinimumBootDiskGb,
  getResolvedEnvironmentDisplay,
} from "../../lib/environment-configuration";
import {
  getEligibleExistingVolumes,
  getStoragePlansForRegion,
  suggestBootDiskName,
} from "../../lib/storage-configuration";
import {
  BOOT_SIZE_PRESETS,
  MOCK_BACKUP_POLICIES,
  MOCK_BACKUP_SCHEDULING_ENABLED,
} from "../../mock/storage-catalog";

const fieldLabel = "text-sm font-medium text-muted-foreground";
function newVolumeDefaults(): GpuInstanceFormSchema["additionalVolumes"][number] {
  return {
    id: `vol-${globalThis.crypto?.randomUUID?.() ?? Date.now()}`,
    source: "NEW",
    name: "",
    existingVolumeId: "",
    sizeGb: 100,
    storageTypeId: "standard-ssd",
    deleteOnTermination: false,
    attachmentMode: "READ_WRITE",
    mountPath: "/data",
    autoMount: true,
  };
}

function isPresetSize(size: number) {
  return (BOOT_SIZE_PRESETS as readonly number[]).includes(size);
}

export default function SystemStorageStep() {
  const t = useTranslations("gpuInstances.wizard.storage");
  const nav = useGpuWizardNav();
  const primarySection = usePrimarySectionCardProps(t("title"), t("description"));

  const {
    control,
    register,
    watch,
    setValue,
    getValues,
    formState: { errors },
  } = useFormContext<GpuInstanceFormSchema>();

  const values = watch();
  const regionId = watch("regionId");
  const imageId = watch("imageId");
  const instanceName = watch("instanceName");
  const bootSize = watch("bootDiskSizeGb");
  const bootTypeId = watch("bootDiskTypeId");

  const minDisk = getMinimumBootDiskGb(values);
  const { entry } = getResolvedEnvironmentDisplay(values);
  const plans = getStoragePlansForRegion(regionId);

  const { fields, append, remove } = useFieldArray({
    control,
    name: "additionalVolumes",
  });

  const bootNameCustomized = useRef(false);
  const prevInstanceName = useRef(instanceName);

  const [sizeMode, setSizeMode] = useState<"preset" | "custom">(() =>
    isPresetSize(bootSize) ? "preset" : "custom",
  );
  const [advancedOpen, setAdvancedOpen] = useState(false);

  useEffect(() => {
    const suggested = suggestBootDiskName(instanceName);
    const current = getValues("bootDiskName");
    const prevSuggested = suggestBootDiskName(prevInstanceName.current);
    if (!bootNameCustomized.current && (!current || current === prevSuggested)) {
      setValue("bootDiskName", suggested, { shouldDirty: false });
    }
    prevInstanceName.current = instanceName;
  }, [getValues, instanceName, setValue]);

  useEffect(() => {
    if (!isPresetSize(bootSize)) {
      setSizeMode("custom");
    }
  }, [bootSize]);

  useEffect(() => {
    if (errors.bootDiskName || (errors.snapshotFrequency && values.snapshotsEnabled)) {
      setAdvancedOpen(true);
    }
  }, [errors.bootDiskName, errors.snapshotFrequency, values.snapshotsEnabled]);

  const bootTooSmall = minDisk != null && bootSize < minDisk;
  const eligibleExisting = getEligibleExistingVolumes(values);
  const envReady = Boolean(imageId && entry);

  return (
    <div className="space-y-3">
      {!imageId ? (
        <div className="space-y-2">
          <WizardPrerequisiteHint message={t("selectEnvironmentFirst")} />
          {nav ? (
            <Button
              type="button"
              variant="link"
              className="h-auto p-0 text-brand-500"
              onClick={() => nav.goToStep("environment")}
            >
              {t("goToEnvironment")}
            </Button>
          ) : null}
        </div>
      ) : null}

      <SectionCard
        title={primarySection.title}
        description={primarySection.description}
        className={primarySection.className}
        compact={primarySection.compact}
      >
        <div className="flex flex-col gap-6">
          <section className="space-y-2">
            <WizardSubsectionHeading title={t("sections.selectedEnvironment")} />
            {entry ? (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-gray-200 bg-gray-50/60 px-3 py-2.5 dark:border-gray-800 dark:bg-white/3">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-gray-900 dark:text-white/90">
                    {entry.displayName}
                  </p>
                  <p className="mt-0.5 text-xs text-gray-600 dark:text-gray-300">
                    {entry.osName} {entry.osVersion}
                    {minDisk != null
                      ? ` · ${t("minBootInline", { min: minDisk })}`
                      : null}
                  </p>
                </div>
                {nav ? (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="h-8 shrink-0 rounded-md"
                    onClick={() => nav.goToStep("environment")}
                  >
                    <PencilIcon className="size-4" aria-hidden />
                    {t("change")}
                  </Button>
                ) : null}
              </div>
            ) : (
              <p className="text-muted-foreground-sm">{t("bootImagePending")}</p>
            )}
          </section>

          <section className={cn("space-y-3", !envReady && "pointer-events-none opacity-60")}>
            <WizardSubsectionHeading
              title={t("sections.bootType")}
              description={t("sections.bootTypeDescription")}
            />
            <Controller
              control={control}
              name="bootDiskTypeId"
              render={({ field }) => (
                <RadioGroup
                  value={field.value}
                  onValueChange={field.onChange}
                  className="grid items-stretch gap-2 lg:grid-cols-3"
                  disabled={!envReady}
                >
                  {plans.map((plan) => (
                    <StorageTypeCard
                      key={plan.id}
                      plan={plan}
                      selected={field.value === plan.id}
                    />
                  ))}
                </RadioGroup>
              )}
            />
            {errors.bootDiskTypeId ? (
              <p className="text-sm text-brand-magenta-500" role="alert">
                {errors.bootDiskTypeId.message}
              </p>
            ) : null}
          </section>

          <section className={cn("space-y-3", !envReady && "pointer-events-none opacity-60")}>
            <WizardSubsectionHeading
              title={t("sections.bootSize")}
              trailing={
                minDisk != null ? (
                  <span className="text-xs font-normal text-muted-foreground">
                    {t("minBootHelper", { min: minDisk })}
                  </span>
                ) : null
              }
            />
            <div className="flex flex-wrap gap-2">
              {BOOT_SIZE_PRESETS.map((preset) => {
                const plan = plans.find((p) => p.id === bootTypeId);
                const effectiveMin = Math.max(minDisk ?? 0, plan?.minBootGb ?? 0);
                const disabled =
                  preset < effectiveMin || (plan != null && preset > plan.maxBootGb);
                const isSelected = sizeMode === "preset" && bootSize === preset;
                return (
                  <Button
                    key={preset}
                    type="button"
                    variant={isSelected ? "default" : "outline"}
                    size="sm"
                    className="rounded-md transition-colors duration-200 motion-reduce:transition-none"
                    disabled={disabled || !envReady}
                    onClick={() => {
                      setSizeMode("preset");
                      setValue("bootDiskSizeGb", preset, { shouldDirty: true });
                    }}
                  >
                    {preset} GB
                  </Button>
                );
              })}
              <Button
                type="button"
                variant={sizeMode === "custom" ? "default" : "outline"}
                size="sm"
                className="rounded-md"
                disabled={!envReady}
                onClick={() => setSizeMode("custom")}
              >
                {t("customSize")}
              </Button>
            </div>
            {sizeMode === "custom" ? (
              <div className="animate-in fade-in slide-in-from-top-1 duration-200 motion-reduce:animate-none">
                <Label className={fieldLabel} htmlFor="boot-disk-size-custom">
                  {t("diskSizeGb")}
                </Label>
                <Input
                  id="boot-disk-size-custom"
                  type="number"
                  className="mt-1.5 h-11 max-w-xs rounded-md"
                  {...register("bootDiskSizeGb", { valueAsNumber: true })}
                />
              </div>
            ) : null}
            {bootTooSmall ? (
              <Alert variant="warning" className="py-2">
                <InfoCircleIcon />
                <AlertDescription>
                  {t("bootTooSmall", { min: minDisk, current: bootSize })}
                </AlertDescription>
              </Alert>
            ) : null}
            {errors.bootDiskSizeGb ? (
              <p className="text-sm text-brand-magenta-500" role="alert">
                {errors.bootDiskSizeGb.message}
              </p>
            ) : null}
          </section>

          <section className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <WizardSubsectionHeading
                title={t("sections.volumes")}
                description={t("sections.volumesDescription")}
                trailing={
                  <Badge variant="light" color="gray" size="sm">
                    {t("optional")}
                  </Badge>
                }
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                className={cn(gpuOutlineActionClass, "h-8 shrink-0 rounded-md")}
                disabled={!envReady}
                onClick={() => {
                  setValue("additionalStorageEnabled", true);
                  append(newVolumeDefaults());
                }}
              >
                <PlusIcon className="size-4" aria-hidden />
                {t("addVolumeButton")}
              </Button>
            </div>
            {fields.length === 0 ? (
              <p className="text-muted-foreground-xs">{t("noVolumes")}</p>
            ) : (
              <div className="space-y-2">
                {fields.map((field, index) => (
                  <VolumeCard
                    key={field.id}
                    index={index}
                    control={control}
                    register={register}
                    watch={watch}
                    setValue={setValue}
                    remove={() => remove(index)}
                    eligibleExisting={eligibleExisting}
                    plans={plans}
                    t={t}
                  />
                ))}
              </div>
            )}
            {errors.additionalVolumes ? (
              <p className="text-sm text-brand-magenta-500" role="alert">
                {String(errors.additionalVolumes.message)}
              </p>
            ) : null}
          </section>

          {values.bootDeleteWithInstance ? (
            <p className="flex items-start gap-2 text-xs text-gray-600 dark:text-gray-300">
              <InfoCircleIcon className="mt-0.5 size-4 shrink-0 text-gray-500" aria-hidden />
              {t("retentionVisibleNote")}
            </p>
          ) : null}

          {envReady ? (
            <Collapsible open={advancedOpen} onOpenChange={setAdvancedOpen}>
              <CollapsibleTrigger
                className={cn(
                  "flex w-full items-center justify-between gap-2 rounded-md border border-gray-200 bg-gray-50/80 px-3 py-2.5 text-sm font-medium text-gray-800 transition-colors hover:bg-gray-50 dark:border-gray-800 dark:bg-white/5 dark:text-white/90 dark:hover:bg-white/8",
                  (errors.bootDiskName || errors.snapshotFrequency) &&
                    "border-brand-400 ring-1 ring-brand-400/30",
                )}
              >
                <span className="inline-flex items-center gap-2">
                  <GearTwoIcon className="size-4 text-brand-500" aria-hidden />
                  {t("sections.advanced")}
                </span>
                <ChevronDownIcon className="size-4 text-gray-500 transition-transform duration-300 in-data-panel-open:rotate-180 motion-reduce:transition-none" />
              </CollapsibleTrigger>
              <CollapsibleContent panelAnimation="wizard-nested" className="mt-2 space-y-4 rounded-md border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-white/3">
                <div className="space-y-2">
                  <Label className={fieldLabel}>{t("advancedSections.bootName")}</Label>
                  <p className="text-muted-foreground-xs">
                    {t("advancedSections.bootNameHint")}
                  </p>
                  <BootDiskNameInput
                    register={register}
                    onCustomize={() => {
                      bootNameCustomized.current = true;
                    }}
                  />
                  {errors.bootDiskName ? (
                    <p className="text-sm text-brand-magenta-500" role="alert">
                      {errors.bootDiskName.message}
                    </p>
                  ) : null}
                </div>

                <div className="space-y-2 border-t border-gray-100 pt-4 dark:border-gray-800">
                  <p className={fieldLabel}>{t("advancedSections.existingVolume")}</p>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="h-8 rounded-md"
                    onClick={() => {
                      setValue("additionalStorageEnabled", true);
                      append({
                        ...newVolumeDefaults(),
                        source: "EXISTING",
                        name: "",
                        existingVolumeId: "",
                      });
                    }}
                  >
                    <PlusIcon className="size-4" aria-hidden />
                    {t("advancedSections.existingVolumeAdd")}
                  </Button>
                </div>

                <div className="space-y-2 border-t border-gray-100 pt-4 dark:border-gray-800">
                  <p className={fieldLabel}>{t("advancedSections.sharedStorage")}</p>
                  <p className="text-muted-foreground-xs">{t("shared.disabled")}</p>
                </div>

                <div className="space-y-3 border-t border-gray-100 pt-4 dark:border-gray-800">
                  <p className={fieldLabel}>{t("advancedSections.dataProtection")}</p>
                  <dl className="space-y-2 text-sm">
                    <div className="flex items-start gap-2">
                      <ShieldCheckIcon className="mt-0.5 size-4 text-brand-500" aria-hidden />
                      <KeyValueRow
                        label={t("encryption")}
                        value={values.diskEncryptionEnabled ? t("encryptionOn") : t("encryptionOff")}
                      />
                    </div>
                  </dl>
                  <Controller
                    control={control}
                    name="bootDeleteWithInstance"
                    render={({ field }) => (
                      <label className="flex items-center gap-2 text-sm text-gray-800 dark:text-white/90">
                        <Switch checked={field.value} onCheckedChange={field.onChange} />
                        {t("bootDeleteToggle")}
                      </label>
                    )}
                  />
                  <p className="text-muted-foreground-xs">{t("retentionWarning")}</p>
                </div>

                <div className="space-y-2 border-t border-gray-100 pt-4 dark:border-gray-800">
                  <p className={fieldLabel}>{t("advancedSections.backup")}</p>
                  {MOCK_BACKUP_SCHEDULING_ENABLED ? (
                    <BackupSchedulingFields control={control} values={values} t={t} />
                  ) : (
                    <p className="text-muted-foreground-xs">{t("backupDisabledNote")}</p>
                  )}
                </div>
              </CollapsibleContent>
            </Collapsible>
          ) : null}
        </div>
      </SectionCard>
    </div>
  );
}

function BootDiskNameInput({
  register,
  onCustomize,
}: {
  register: ReturnType<typeof useFormContext<GpuInstanceFormSchema>>["register"];
  onCustomize: () => void;
}) {
  const { onChange, ...field } = register("bootDiskName");
  return (
    <Input
      className="h-10 rounded-md"
      {...field}
      onChange={(event) => {
        onCustomize();
        void onChange(event);
      }}
    />
  );
}

function BackupSchedulingFields({
  control,
  values,
  t,
}: {
  control: ReturnType<typeof useFormContext<GpuInstanceFormSchema>>["control"];
  values: GpuInstanceFormSchema;
  t: ReturnType<typeof useTranslations>;
}) {
  return (
    <>
      <div className="flex items-center justify-between gap-3">
        <Label className={fieldLabel}>{t("backupEnable")}</Label>
        <Controller
          control={control}
          name="snapshotsEnabled"
          render={({ field }) => <Switch checked={field.value} onCheckedChange={field.onChange} />}
        />
      </div>
      {values.snapshotsEnabled ? (
        <Controller
          control={control}
          name="snapshotFrequency"
          render={({ field }) => (
            <Select value={field.value} onValueChange={field.onChange}>
              <SelectTrigger className="h-10 rounded-md">
                <SelectValue placeholder={t("backupPolicyPlaceholder")} />
              </SelectTrigger>
              <SelectContent>
                {MOCK_BACKUP_POLICIES.map((p) => (
                  <SelectItem key={p.id} value={p.id}>
                    {p.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        />
      ) : null}
    </>
  );
}

function VolumeCard({
  index,
  control,
  register,
  watch,
  setValue,
  remove,
  eligibleExisting,
  plans,
  t,
}: {
  index: number;
  control: ReturnType<typeof useFormContext<GpuInstanceFormSchema>>["control"];
  register: ReturnType<typeof useFormContext<GpuInstanceFormSchema>>["register"];
  watch: ReturnType<typeof useFormContext<GpuInstanceFormSchema>>["watch"];
  setValue: ReturnType<typeof useFormContext<GpuInstanceFormSchema>>["setValue"];
  remove: () => void;
  eligibleExisting: ReturnType<typeof getEligibleExistingVolumes>;
  plans: ReturnType<typeof getStoragePlansForRegion>;
  t: ReturnType<typeof useTranslations>;
}) {
  const source = watch(`additionalVolumes.${index}.source`);

  return (
    <MotionVolumeShell className="rounded-md border border-gray-200 p-3 dark:border-gray-700">
      <div className="mb-3 flex items-center justify-between gap-2">
        <p className="text-sm font-semibold text-gray-900 dark:text-white/90">
          {t("volumeLabel", { n: index + 1 })}
        </p>
        <Button type="button" variant="ghost" size="sm" className="h-8" onClick={remove}>
          <TrashBinIcon className="size-4" aria-hidden />
          <span className="sr-only">{t("removeVolume")}</span>
        </Button>
      </div>

      {source === "EXISTING" ? (
        <div className="space-y-2">
          <p className="text-xs text-gray-600 dark:text-gray-300">{t("existingVolumeWarning")}</p>
          <Controller
            control={control}
            name={`additionalVolumes.${index}.existingVolumeId`}
            render={({ field }) => (
              <Select
                value={field.value ?? ""}
                onValueChange={(id) => {
                  field.onChange(id);
                  const vol = eligibleExisting.find((e) => e.id === id);
                  if (vol) {
                    setValue(`additionalVolumes.${index}.sizeGb`, vol.sizeGb);
                    setValue(`additionalVolumes.${index}.storageTypeId`, vol.storageTypeId);
                    setValue(`additionalVolumes.${index}.name`, vol.name);
                  }
                }}
              >
                <SelectTrigger className="h-10 rounded-md">
                  <SelectValue placeholder={t("existingVolumePlaceholder")} />
                </SelectTrigger>
                <SelectContent>
                  {eligibleExisting.map((vol) => (
                    <SelectItem key={vol.id} value={vol.id}>
                      {vol.name} · {vol.sizeGb} GB · {vol.storageTypeId}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-1.5 sm:col-span-2">
            <Label className={fieldLabel}>{t("volumeName")}</Label>
            <Input className="h-10 rounded-md" {...register(`additionalVolumes.${index}.name`)} />
          </div>
          <div className="space-y-1.5">
            <Label className={fieldLabel}>{t("volumeType")}</Label>
            <Controller
              control={control}
              name={`additionalVolumes.${index}.storageTypeId`}
              render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger className="h-10 rounded-md">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {plans.map((p) => (
                      <SelectItem key={p.id} value={p.id}>
                        {p.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
          </div>
          <div className="space-y-1.5">
            <Label className={fieldLabel}>{t("volumeSize")}</Label>
            <Input
              type="number"
              className="h-10 rounded-md"
              {...register(`additionalVolumes.${index}.sizeGb`, { valueAsNumber: true })}
            />
          </div>
        </div>
      )}

      <Collapsible className="mt-3">
        <CollapsibleTrigger className="text-xs font-medium text-brand-emphasis">
          {t("mountConfiguration")}
          <ChevronDownIcon className="ms-1 inline size-3.5 transition-transform duration-300 in-data-panel-open:rotate-180" />
        </CollapsibleTrigger>
        <CollapsibleContent panelAnimation="wizard-nested" className="mt-2 grid gap-2 sm:grid-cols-2">
          <Input
            placeholder="/data"
            className="h-10 rounded-md"
            {...register(`additionalVolumes.${index}.mountPath`)}
          />
          <Controller
            control={control}
            name={`additionalVolumes.${index}.autoMount`}
            render={({ field }) => (
              <label className="flex items-center gap-2 text-sm">
                <Switch checked={field.value} onCheckedChange={field.onChange} />
                {t("autoMount")}
              </label>
            )}
          />
          <Controller
            control={control}
            name={`additionalVolumes.${index}.deleteOnTermination`}
            render={({ field }) => (
              <label className="flex items-center gap-2 text-sm sm:col-span-2">
                <Switch checked={field.value} onCheckedChange={field.onChange} />
                {t("volumeDeleteWithInstance")}
              </label>
            )}
          />
          {source === "NEW" ? (
            <div className="flex flex-wrap gap-2 sm:col-span-2">
              <Controller
                control={control}
                name={`additionalVolumes.${index}.source`}
                render={({ field }) => (
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    className="h-8 rounded-md text-xs"
                    onClick={() => field.onChange("EXISTING")}
                  >
                    {t("sourceExisting")}
                  </Button>
                )}
              />
            </div>
          ) : (
            <Controller
              control={control}
              name={`additionalVolumes.${index}.source`}
              render={({ field }) => (
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  className="h-8 rounded-md text-xs sm:col-span-2"
                  onClick={() => {
                    field.onChange("NEW");
                    setValue(`additionalVolumes.${index}.existingVolumeId`, "");
                  }}
                >
                  {t("sourceNew")}
                </Button>
              )}
            />
          )}
        </CollapsibleContent>
      </Collapsible>
    </MotionVolumeShell>
  );
}

function MotionVolumeShell({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      className={cn(
        "animate-in fade-in slide-in-from-top-1 duration-200 motion-reduce:animate-none",
        className,
      )}
    >
      {children}
    </div>
  );
}