"use client";

import SectionCard from "@/components/common/section-card";
import EnvironmentTypeCard from "../environment/environment-type-card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { gpuCompactOutlineActionClass } from "../../shared/gpu-button-classes";
import {
  Combobox,
  ComboboxContent,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@/components/ui/combobox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
import {
  BoxIcon,
  ChevronDownIcon,
  CloudShellIcon,
  GearTwoIcon,
  InfoCircleIcon,
  LayerIcon,
  PlusIcon,
  TrashBinIcon,
} from "@/icons";
import { cn } from "@/utils";
import { Controller, useFieldArray, useFormContext } from "react-hook-form";
import { useTranslations } from "next-intl";
import { useEffect, useMemo, useRef } from "react";
import { usePrimarySectionCardProps } from "../gpu-wizard-presentation";
import WizardSubsectionHeading from "../wizard-subsection-heading";
import { useGpuWizardNav } from "../gpu-wizard-nav";
import WizardPrerequisiteHint from "../wizard-prerequisite-hint";
import type { GpuInstanceFormSchema } from "../../lib/schema";
import type { CompatibilityStatus, EnvironmentCatalogEntry, EnvironmentType } from "../../mock/environment-types";
import { MOCK_CUSTOM_ENVIRONMENT_ENABLED } from "../../mock/environment-catalog";
import {
  applyEnvironmentSelection,
  getPublishedVersion,
  getResolvedEnvironmentDisplay,
  getSelectableVersions,
  isEnvironmentEligible,
  listCompatibleTypes,
  listImagesForOs,
  listOsOptionsForType,
  recommendEnvironmentType,
  suggestDefaultEnvironment,
} from "../../lib/environment-configuration";

const fieldLabel = "text-sm font-medium text-muted-foreground";
function imageSubtitle(entry: EnvironmentCatalogEntry) {
  const parts = [
    `${entry.osName} ${entry.osVersion}`,
    entry.frameworkName && entry.frameworkVersion
      ? `${entry.frameworkName} ${entry.frameworkVersion}`
      : entry.frameworkName,
    entry.cudaVersion ? `CUDA ${entry.cudaVersion}` : null,
  ].filter(Boolean);
  return parts.join(" · ");
}

function versionOptionLabel(v: { label: string; cudaVersion?: string }) {
  return v.cudaVersion ? `${v.label} · CUDA ${v.cudaVersion}` : v.label;
}

const compatBadgeColor: Record<
  CompatibilityStatus,
  "success" | "warning" | "error" | "gray"
> = {
  COMPATIBLE: "success",
  INCOMPATIBLE: "error",
  UNKNOWN: "gray",
  UNAVAILABLE: "error",
};

export default function EnvironmentStep() {
  const t = useTranslations("gpuInstances.wizard.environment");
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

  const gpuReady =
    Boolean(watch("regionId")) &&
    Boolean(watch("gpuOfferingId")) &&
    Boolean(watch("computeProfileId"));

  const envType = watch("environmentType");
  const envImageId = watch("environmentImageId");
  const envOsId = watch("environmentOsId");
  const envVersion = watch("environmentVersion");

  const formSlice = {
    regionId: watch("regionId"),
    gpuOfferingId: watch("gpuOfferingId"),
  };

  const compatibleTypes = listCompatibleTypes(formSlice);
  const recommendedType = gpuReady ? recommendEnvironmentType(getValues()) : undefined;

  const defaulted = useRef(false);
  useEffect(() => {
    if (defaulted.current || !gpuReady) {
      return;
    }
    if (getValues("environmentImageId")) {
      defaulted.current = true;
      return;
    }
    const patch = suggestDefaultEnvironment(getValues());
    if (patch) {
      Object.entries(patch).forEach(([k, v]) =>
        setValue(k as keyof GpuInstanceFormSchema, v as never, { shouldDirty: false }),
      );
    }
    defaulted.current = true;
  }, [getValues, gpuReady, setValue]);

  const osOptions =
    envType && gpuReady
      ? listOsOptionsForType(formSlice, envType as EnvironmentType)
      : [];

  const effectiveOsId = envOsId || osOptions[0]?.id || "";
  const imageOptions =
    envType && gpuReady && effectiveOsId
      ? listImagesForOs(formSlice, envType as EnvironmentType, effectiveOsId)
      : [];

  const selectedEntry =
    envImageId ? getResolvedEnvironmentDisplay(getValues()).entry : undefined;
  const versionOptions = selectedEntry ? getSelectableVersions(selectedEntry) : [];
  const selectedVersion =
    selectedEntry && envVersion
      ? getPublishedVersion(selectedEntry, envVersion)
      : versionOptions[0];

  useEffect(() => {
    if (!gpuReady || !envType) {
      return;
    }
    if (imageOptions.length === 1 && envImageId !== imageOptions[0].id) {
      const entry = imageOptions[0];
      const version = getSelectableVersions(entry)[0];
      if (version) {
        const patch = applyEnvironmentSelection(getValues(), entry, version);
        Object.entries(patch).forEach(([k, v]) =>
          setValue(k as keyof GpuInstanceFormSchema, v as never, { shouldDirty: false }),
        );
      }
    }
  }, [envImageId, envType, getValues, gpuReady, imageOptions, setValue]);

  useEffect(() => {
    if (!selectedEntry || versionOptions.length !== 1) {
      return;
    }
    const only = versionOptions[0];
    if (envVersion !== only.id) {
      const patch = applyEnvironmentSelection(getValues(), selectedEntry, only);
      Object.entries(patch).forEach(([k, v]) =>
        setValue(k as keyof GpuInstanceFormSchema, v as never, { shouldDirty: false }),
      );
    }
  }, [envVersion, getValues, selectedEntry, setValue, versionOptions]);

  const { fields, append, remove } = useFieldArray({
    control,
    name: "environmentVariables",
  });

  const applyEntry = (entryId: string) => {
    const entry = imageOptions.find((e) => e.id === entryId) ?? getResolvedEnvironmentDisplay(getValues()).entry;
    if (!entry) {
      return;
    }
    const version = getSelectableVersions(entry)[0];
    if (!version) {
      return;
    }
    const patch = applyEnvironmentSelection(getValues(), entry, version);
    Object.entries(patch).forEach(([k, v]) =>
      setValue(k as keyof GpuInstanceFormSchema, v as never, { shouldDirty: true }),
    );
  };

  const onTypeChange = (type: EnvironmentType) => {
    setValue("environmentType", type, { shouldDirty: true });
    setValue("environmentImageId", "");
    setValue("environmentVersion", "");
    setValue("environmentOsId", "");
    setValue("imageId", "");
    setValue("imageVersion", "");
    const firstOs = listOsOptionsForType(formSlice, type)[0];
    if (firstOs) {
      setValue("environmentOsId", firstOs.id, { shouldDirty: true });
      const entry = listImagesForOs(formSlice, type, firstOs.id)[0];
      if (entry) {
        applyEntry(entry.id);
      }
    }
  };

  const typeCards = [
    {
      value: "UBUNTU_CUDA" as const,
      title: t("types.ubuntuCuda.title"),
      description: t("types.ubuntuCuda.short"),
      badge:
        recommendedType === "UBUNTU_CUDA"
          ? t("recommendedBadge")
          : undefined,
      logoPath: "/images/gpu-environments/cuda.jpg",
      disabled: !compatibleTypes.includes("UBUNTU_CUDA"),
    },
    {
      value: "PYTORCH" as const,
      title: t("types.pytorch.title"),
      description: t("types.pytorch.short"),
      badge: recommendedType === "PYTORCH" ? t("recommendedBadge") : undefined,
      logoPath: "/images/gpu-environments/pytorch.webp",
      disabled: !compatibleTypes.includes("PYTORCH"),
    },
    {
      value: "TENSORFLOW" as const,
      title: t("types.tensorflow.title"),
      description: t("types.tensorflow.short"),
      badge: recommendedType === "TENSORFLOW" ? t("recommendedBadge") : undefined,
      logoPath: "/images/gpu-environments/tensorflow.webp",
      disabled: !compatibleTypes.includes("TENSORFLOW"),
    },
    {
      value: "CUSTOM_VM" as const,
      title: t("types.custom.title"),
      description: t("types.custom.short"),
      icon: <BoxIcon className="size-8" />,
      disabled: !MOCK_CUSTOM_ENVIRONMENT_ENABLED || !compatibleTypes.includes("CUSTOM_VM"),
      unavailableTooltip: t("customUnavailableTooltip"),
    },
  ];

  const compatStatus = selectedEntry
    ? isEnvironmentEligible(selectedEntry, formSlice)
    : undefined;

  const showAdvanced = Boolean(gpuReady && selectedEntry);

  return (
    <div className="space-y-3">
      {!gpuReady ? (
        <div className="space-y-2">
          <WizardPrerequisiteHint message={t("gpuRequired")} />
          {nav ? (
            <Button
              type="button"
              variant="link"
              className="h-auto p-0 text-brand-500"
              onClick={() => nav.goToStep("gpu")}
            >
              {t("goToGpu")}
            </Button>
          ) : null}
        </div>
      ) : compatibleTypes.length === 0 ? (
        <Alert variant="warning">
          <InfoCircleIcon />
          <AlertDescription>{t("noCompatible")}</AlertDescription>
        </Alert>
      ) : null}

      <SectionCard
        title={primarySection.title}
        description={primarySection.description ?? t("description")}
        className={primarySection.className}
        compact={primarySection.compact}
      >
        <div className="flex flex-col gap-6">
          <section className="space-y-2">
            <WizardSubsectionHeading
              title={t("sections.type")}
              description={t("sections.typeDescription")}
            />
            <Controller
              control={control}
              name="environmentType"
              render={({ field }) => (
                <RadioGroup
                  value={field.value}
                  onValueChange={(v) => onTypeChange(v as EnvironmentType)}
                  className="grid items-stretch gap-2 sm:grid-cols-2"
                  disabled={!gpuReady}
                >
                  {typeCards.map((card) => (
                    <EnvironmentTypeCard
                      key={card.value}
                      value={card.value}
                      selected={field.value === card.value}
                      disabled={card.disabled}
                      title={card.title}
                      description={card.description}
                      badge={card.badge}
                      icon={card.icon}
                      logoPath={card.logoPath}
                      unavailableTooltip={
                        "unavailableTooltip" in card ? card.unavailableTooltip : undefined
                      }
                    />
                  ))}
                </RadioGroup>
              )}
            />
            {errors.environmentType ? (
              <p className="text-sm text-brand-magenta-500" role="alert">
                {errors.environmentType.message}
              </p>
            ) : null}
          </section>

          <section className={cn("space-y-3", !envType && "opacity-90")}>
            <WizardSubsectionHeading
              title={t("sections.imageVersion")}
              description={t("sections.imageVersionDescription")}
            />
            {!envType ? (
              <p className="text-muted-foreground-sm">{t("selectTypeFirst")}</p>
            ) : (
              <div className="space-y-3 rounded-md border border-gray-200 bg-gray-50/40 p-3 dark:border-gray-800 dark:bg-white/3">
                {osOptions.length > 1 ? (
                  <div className="space-y-2">
                    <Label className={fieldLabel}>{t("operatingSystem")}</Label>
                    <Controller
                      control={control}
                      name="environmentOsId"
                      render={({ field }) => (
                        <Combobox
                          value={field.value}
                          onValueChange={(value) => {
                            if (value == null) {
                              return;
                            }
                            field.onChange(value);
                            const entry = listImagesForOs(
                              formSlice,
                              envType as EnvironmentType,
                              value,
                            )[0];
                            if (entry) {
                              applyEntry(entry.id);
                            }
                          }}
                          itemToStringLabel={(id) =>
                            osOptions.find((o) => o.id === id)?.label ?? String(id)
                          }
                        >
                          <ComboboxInput
                            placeholder={t("osPlaceholder")}
                            showTrigger
                            className="h-11 w-full rounded-md"
                          />
                          <ComboboxContent>
                            <ComboboxList>
                              {osOptions.map((os) => (
                                <ComboboxItem key={os.id} value={os.id}>
                                  {os.label}
                                </ComboboxItem>
                              ))}
                            </ComboboxList>
                          </ComboboxContent>
                        </Combobox>
                      )}
                    />
                  </div>
                ) : null}

                <div className="space-y-2">
                  <Label className={fieldLabel}>{t("environmentImage")}</Label>
                  {imageOptions.length === 0 ? (
                    <p className="text-sm text-gray-600 dark:text-gray-300">
                      {t("noImagesForType")}
                    </p>
                  ) : imageOptions.length === 1 ? (
                    <div className="flex items-start gap-2 rounded-md border border-gray-200 bg-white px-3 py-2.5 dark:border-gray-700 dark:bg-gray-900/40">
                      <LayerIcon className="mt-0.5 size-4 shrink-0 text-brand-500" aria-hidden />
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-gray-900 dark:text-white/90">
                          {imageOptions[0].displayName}
                        </p>
                        <p className="text-muted-foreground-xs">
                          {imageSubtitle(imageOptions[0])}
                        </p>
                      </div>
                    </div>
                  ) : (
                    <Controller
                      control={control}
                      name="environmentImageId"
                      render={({ field }) => (
                        <Select
                          value={field.value}
                          onValueChange={(id) => {
                            if (id == null) {
                              return;
                            }
                            applyEntry(id);
                          }}
                          itemToStringLabel={(id) =>
                            imageOptions.find((e) => e.id === id)?.displayName ?? String(id)
                          }
                        >
                          <SelectTrigger className="h-11 rounded-md">
                            <SelectValue placeholder={t("imagePlaceholder")} />
                          </SelectTrigger>
                          <SelectContent>
                            {imageOptions.map((entry) => (
                              <SelectItem key={entry.id} value={entry.id}>
                                {entry.displayName} — {imageSubtitle(entry)}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      )}
                    />
                  )}
                  {errors.environmentImageId ? (
                    <p className="text-sm text-brand-magenta-500" role="alert">
                      {errors.environmentImageId.message}
                    </p>
                  ) : null}
                </div>

                {selectedEntry && versionOptions.length > 1 ? (
                  <div className="space-y-2">
                    <Label className={fieldLabel}>{t("imageVersion")}</Label>
                    <Controller
                      control={control}
                      name="environmentVersion"
                      render={({ field }) => (
                        <Select
                          value={field.value}
                          onValueChange={(versionId) => {
                            if (versionId == null) {
                              return;
                            }
                            const version = getPublishedVersion(selectedEntry, versionId);
                            if (version) {
                              const patch = applyEnvironmentSelection(
                                getValues(),
                                selectedEntry,
                                version,
                              );
                              Object.entries(patch).forEach(([k, v]) =>
                                setValue(k as keyof GpuInstanceFormSchema, v as never, {
                                  shouldDirty: true,
                                }),
                              );
                            }
                          }}
                          itemToStringLabel={(id) => {
                            const v = versionOptions.find((item) => item.id === id);
                            return v ? versionOptionLabel(v) : String(id);
                          }}
                        >
                          <SelectTrigger className="h-11 rounded-md">
                            <SelectValue placeholder={t("versionPlaceholder")} />
                          </SelectTrigger>
                          <SelectContent>
                            {versionOptions.map((v) => (
                              <SelectItem key={v.id} value={v.id}>
                                {versionOptionLabel(v)}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      )}
                    />
                    {errors.environmentVersion ? (
                      <p className="text-sm text-brand-magenta-500">{errors.environmentVersion.message}</p>
                    ) : null}
                  </div>
                ) : selectedEntry && selectedVersion ? (
                  <div className="space-y-1.5">
                    <Label className={fieldLabel}>{t("imageVersion")}</Label>
                    <p className="rounded-md border border-gray-200 bg-white px-3 py-2.5 text-sm font-medium text-gray-800 dark:border-gray-700 dark:bg-gray-900/40 dark:text-white/90">
                      {versionOptionLabel(selectedVersion)}
                    </p>
                  </div>
                ) : null}
              </div>
            )}
          </section>

          <section className={cn("space-y-3", !selectedEntry && "opacity-90")}>
            <div className="flex flex-wrap items-start justify-between gap-2">
              <WizardSubsectionHeading
                title={t("sections.includedSoftware")}
                description={t("sections.includedSoftwareDescription")}
              />
              {compatStatus ? (
                <Badge variant="light" color={compatBadgeColor[compatStatus]} size="sm">
                  {t(`compat.${compatStatus}`)}
                </Badge>
              ) : null}
            </div>
            {!selectedEntry ? (
              <p className="text-muted-foreground-sm">{t("softwareEmpty")}</p>
            ) : (
              <div className="rounded-md border border-gray-200 bg-white p-3 dark:border-gray-800 dark:bg-white/3">
                <dl className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  <SpecItem
                    label={t("fields.os")}
                    value={`${selectedEntry.osName} ${selectedEntry.osVersion}`}
                  />
                  <SpecItem
                    label={t("fields.cuda")}
                    value={
                      selectedVersion?.cudaVersion ??
                      selectedEntry.cudaVersion ??
                      t("notSpecified")
                    }
                  />
                  <SpecItem
                    label={t("fields.driver")}
                    value={
                      selectedVersion?.gpuDriverVersion ??
                      selectedEntry.gpuDriverVersion ??
                      t("notSpecified")
                    }
                  />
                  <SpecItem
                    label={t("fields.python")}
                    value={
                      selectedVersion?.pythonVersion ??
                      selectedEntry.pythonVersion ??
                      t("notSpecified")
                    }
                  />
                  <SpecItem
                    label={t("fields.framework")}
                    value={
                      selectedEntry.frameworkName
                        ? selectedVersion?.frameworkVersion
                          ? `${selectedEntry.frameworkName} ${selectedVersion.frameworkVersion}`
                          : selectedEntry.frameworkName
                        : t("none")
                    }
                  />
                  <SpecItem
                    label={t("fields.minDisk")}
                    value={`${selectedEntry.minimumBootDiskGb} GB`}
                  />
                  <SpecItem
                    label={t("fields.installMethod")}
                    value={selectedEntry.installMethod ?? t("notSpecified")}
                  />
                </dl>

                <Collapsible defaultOpen={false} className="mt-3 border-t border-gray-200 pt-3 dark:border-gray-800">
                  <CollapsibleTrigger className="flex w-full items-center gap-2 text-xs font-medium text-brand-500">
                    <CloudShellIcon className="size-3.5" aria-hidden />
                    {t("viewImageDetails")}
                    <ChevronDownIcon className="ms-auto size-3.5 transition-transform duration-300 in-data-panel-open:rotate-180" />
                  </CollapsibleTrigger>
                  <CollapsibleContent panelAnimation="wizard-nested" className="pt-2">
                    <dl className="grid gap-2 text-xs sm:grid-cols-2">
                      <SpecItem label={t("detail.imageId")} value={selectedEntry.id} />
                      <SpecItem
                        label={t("detail.version")}
                        value={selectedVersion?.label ?? t("notSpecified")}
                      />
                      <SpecItem
                        label={t("detail.architecture")}
                        value={selectedEntry.architecture}
                      />
                      <SpecItem
                        label={t("detail.status")}
                        value={selectedEntry.status}
                      />
                      <SpecItem
                        label={t("advanced.digest")}
                        value={selectedVersion?.digest ?? t("advanced.noDigest")}
                      />
                      {selectedEntry.containerRuntime ? (
                        <SpecItem
                          label={t("fields.containerToolkit")}
                          value={selectedEntry.containerRuntime}
                        />
                      ) : null}
                    </dl>
                  </CollapsibleContent>
                </Collapsible>
              </div>
            )}
          </section>

          {showAdvanced ? (
            <Collapsible defaultOpen={false}>
              <CollapsibleTrigger
                className={cn(
                  "flex w-full items-center justify-between gap-2 rounded-md border border-gray-200 bg-gray-50/80 px-3 py-2.5 text-sm font-medium text-gray-800 transition-colors hover:bg-gray-50 dark:border-gray-800 dark:bg-white/5 dark:text-white/90",
                )}
              >
                <span className="inline-flex items-center gap-2">
                  <GearTwoIcon className="size-4 text-brand-500" aria-hidden />
                  {t("advanced.title")}
                </span>
                <ChevronDownIcon className="size-4 text-gray-500 transition-transform duration-300 in-data-panel-open:rotate-180 motion-reduce:transition-none" />
              </CollapsibleTrigger>
              <CollapsibleContent panelAnimation="wizard-nested" className="mt-2 space-y-4 rounded-md border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-white/3">
                <EnvVarsSection fields={fields} append={append} remove={remove} register={register} t={t} />
                <StartupSection control={control} register={register} t={t} />
              </CollapsibleContent>
            </Collapsible>
          ) : null}
        </div>
      </SectionCard>
    </div>
  );
}

function SpecItem({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-muted-foreground-xs">{label}</dt>
      <dd className="mt-0.5 text-sm font-medium text-gray-800 dark:text-white/90">{value}</dd>
    </div>
  );
}

function EnvVarsSection({
  fields,
  append,
  remove,
  register,
  t,
}: {
  fields: { id: string }[];
  append: (v: { name: string; value: string }) => void;
  remove: (i: number) => void;
  register: ReturnType<typeof useFormContext<GpuInstanceFormSchema>>["register"];
  t: ReturnType<typeof useTranslations>;
}) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <Label className={fieldLabel}>{t("advanced.envVars")}</Label>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className={cn(gpuCompactOutlineActionClass, "h-8 rounded-md")}
          onClick={() => append({ name: "", value: "" })}
        >
          <PlusIcon className="size-4" />
          {t("advanced.addVar")}
        </Button>
      </div>
      {fields.map((field, index) => (
        <div key={field.id} className="flex flex-wrap gap-2">
          <Input
            className="h-10 min-w-32 flex-1 rounded-md"
            placeholder={t("advanced.varName")}
            {...register(`environmentVariables.${index}.name`)}
          />
          <Input
            className="h-10 min-w-32 flex-1 rounded-md"
            placeholder={t("advanced.varValue")}
            {...register(`environmentVariables.${index}.value`)}
          />
          <Button type="button" variant="ghost" size="sm" onClick={() => remove(index)}>
            <TrashBinIcon className="size-4" />
          </Button>
        </div>
      ))}
    </div>
  );
}

function StartupSection({
  control,
  register,
  t,
}: {
  control: ReturnType<typeof useFormContext<GpuInstanceFormSchema>>["control"];
  register: ReturnType<typeof useFormContext<GpuInstanceFormSchema>>["register"];
  t: ReturnType<typeof useTranslations>;
}) {
  const startupOptions = useMemo(
    () =>
      [
        { value: "none" as const, label: t("advanced.startupNone") },
        { value: "template" as const, label: t("advanced.startupTemplate") },
        { value: "cloud_init" as const, label: t("advanced.startupCloudInit") },
      ] satisfies { value: GpuInstanceFormSchema["startupMode"]; label: string }[],
    [t],
  );

  const startupModeLabel = (id: string) =>
    startupOptions.find((o) => o.value === id)?.label ?? id;

  return (
    <div className="space-y-2">
      <Label className={fieldLabel}>{t("advanced.startup")}</Label>
      <Controller
        control={control}
        name="startupMode"
        render={({ field }) => (
          <Combobox
            value={field.value}
            onValueChange={(value) => {
              if (value == null) {
                return;
              }
              field.onChange(value);
            }}
            itemToStringLabel={startupModeLabel}
          >
            <ComboboxInput
              showTrigger
              showClear={false}
              className="h-10 w-full rounded-md"
            />
            <ComboboxContent>
              <ComboboxList>
                {startupOptions.map((option) => (
                  <ComboboxItem key={option.value} value={option.value}>
                    {option.label}
                  </ComboboxItem>
                ))}
              </ComboboxList>
            </ComboboxContent>
          </Combobox>
        )}
      />
      <p className="text-xs text-gray-600 dark:text-gray-300">{t("advanced.startupWarning")}</p>
      <textarea
        className="min-h-20 w-full rounded-md border border-gray-200 p-3 text-sm dark:border-gray-700 dark:bg-gray-900"
        placeholder={t("advanced.scriptPlaceholder")}
        {...register("startupScript")}
      />
    </div>
  );
}