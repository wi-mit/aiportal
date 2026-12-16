"use client";

import SectionCard from "@/components/common/section-card";
import { Badge } from "@/components/ui/badge";
import {
  Combobox,
  ComboboxContent,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@/components/ui/combobox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  AiIcon,
  BrainIcon,
  CheckIcon,
  CodeIcon,
  ComputeCpuIcon,
  InfoCircleIcon,
} from "@/icons";
import { cn } from "@/utils";
import { Controller, useFormContext } from "react-hook-form";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  MOCK_ORGANIZATION,
  MOCK_PROJECTS,
  MOCK_REGIONS,
} from "../../mock/catalog";
import { usePrimarySectionCardProps } from "../gpu-wizard-presentation";
import type { GpuInstanceFormSchema } from "../../lib/schema";
import {
  getOfferingsForRegion,
  sanitizeAfterRegionChange,
} from "../../lib/compatibility";
import { suggestDisplayNameFromInstanceName } from "../../lib/instance-name";

const fieldLabel = "text-sm font-medium text-muted-foreground";

function LabelWithHintTooltip({
  label,
  hint,
  htmlFor,
}: {
  label: string;
  hint: string;
  htmlFor?: string;
}) {
  return (
    <div className="flex items-center gap-1.5">
      <Label htmlFor={htmlFor} className={fieldLabel}>
        {label}
      </Label>
      <Tooltip>
        <TooltipTrigger
          type="button"
          className="inline-flex size-6 shrink-0 items-center justify-center rounded-md text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
          aria-label={hint}
        >
          <InfoCircleIcon className="size-4" />
        </TooltipTrigger>
        <TooltipContent side="top" multiline className="max-w-xs sm:max-w-sm">
          {hint}
        </TooltipContent>
      </Tooltip>
    </div>
  );
}

function regionLabel(regionId: string) {
  return MOCK_REGIONS.find((r) => r.id === regionId)?.label ?? regionId;
}

function RegionOptionBody({
  label,
  gpuAvailable,
  capacityLabel,
  statusAvailable,
  statusLimited,
  comingSoon,
  comingSoonLabel,
}: {
  label: string;
  gpuAvailable: boolean;
  capacityLabel: string;
  statusAvailable: string;
  statusLimited: string;
  comingSoon?: boolean;
  comingSoonLabel?: string;
}) {
  return (
    <span className="flex flex-col items-start gap-1.5 py-0.5 text-start">
      <span className="font-medium text-gray-800 dark:text-white/90">{label}</span>
      {comingSoon ? (
        <Badge variant="light" color="gray" size="sm">
          {comingSoonLabel}
        </Badge>
      ) : (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-normal text-muted-foreground">
            {capacityLabel}
          </span>
          <Badge
            variant="light"
            color={gpuAvailable ? "success" : "warning"}
            size="sm"
            className="gap-1"
          >
            <ComputeCpuIcon className="size-3" aria-hidden />
            {gpuAvailable ? statusAvailable : statusLimited}
          </Badge>
        </div>
      )}
    </span>
  );
}

type WorkloadValue = NonNullable<GpuInstanceFormSchema["workloadType"]>;

function WorkloadChips({
  value,
  onChange,
  options,
  ariaLabel,
}: {
  value: WorkloadValue;
  onChange: (next: WorkloadValue) => void;
  options: { value: WorkloadValue; label: string; icon: ReactNode }[];
  ariaLabel: string;
}) {
  return (
    <div className="flex flex-wrap gap-2" role="radiogroup" aria-label={ariaLabel}>
      {options.map((opt) => {
        const selected = value === opt.value;
        return (
          <button
            key={opt.value}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => onChange(selected ? "" : opt.value)}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-md border px-3 py-2 text-sm font-medium transition-[border-color,background-color,color] duration-200 motion-reduce:transition-none",
              selected
                ? "border-brand-500 bg-brand-50 text-brand-600 dark:border-brand-400 dark:bg-brand-500/10 dark:text-brand-200"
                : "border-gray-200 bg-white text-gray-700 hover:border-gray-300 dark:border-gray-700 dark:bg-transparent dark:text-gray-300 dark:hover:border-gray-600",
            )}
          >
            <span className="text-muted-foreground" aria-hidden>
              {opt.icon}
            </span>
            {opt.label}
            {selected ? (
              <CheckIcon className="size-3.5 shrink-0 text-brand-emphasis" aria-hidden />
            ) : null}
          </button>
        );
      })}
    </div>
  );
}

export default function BasicInformationStep() {
  const t = useTranslations("gpuInstances.wizard.basic");
  const section = usePrimarySectionCardProps(t("title"), t("description"));
  const {
    control,
    register,
    setValue,
    watch,
    formState: { errors },
  } = useFormContext<GpuInstanceFormSchema>();

  const displayNameEdited = useRef(false);
  const [regionResetMessage, setRegionResetMessage] = useState<string | null>(
    null,
  );
  const instanceName = watch("instanceName");
  const regionId = watch("regionId");
  const description = watch("description") ?? "";
  useEffect(() => {
    register("organizationId");
    const orgId = watch("organizationId");
    if (!orgId) {
      setValue("organizationId", MOCK_ORGANIZATION.id, { shouldDirty: false });
    }
    const currentProject = watch("projectId");
    if (!currentProject && MOCK_PROJECTS.length > 0) {
      setValue("projectId", MOCK_PROJECTS[0].id, { shouldDirty: false });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- run once on mount
  }, []);

  const regionOfferings =
    regionId ? getOfferingsForRegion(regionId).filter((o) => o.available) : [];

  const workloadOptions = [
    {
      value: "ai_training" as const,
      label: t("workloads.training"),
      icon: <BrainIcon className="size-4" />,
    },
    {
      value: "ai_inference" as const,
      label: t("workloads.inference"),
      icon: <AiIcon className="size-4" />,
    },
    {
      value: "development" as const,
      label: t("workloads.developmentChip"),
      icon: <CodeIcon className="size-4" />,
    },
    {
      value: "general" as const,
      label: t("workloads.generalChip"),
      icon: <ComputeCpuIcon className="size-4" />,
    },
  ];

  return (
    <SectionCard
      title={section.title}
      description={section.description}
      className={section.className}
      compact={section.compact}
    >
      <div className="space-y-5">
        <div className="flex gap-4">
          <div className="min-w-0 flex-1 space-y-2">
            <LabelWithHintTooltip
              htmlFor="instanceName"
              label={t("instanceName")}
              hint={t("instanceNameHint")}
            />
            <Input
              id="instanceName"
              placeholder={t("instanceNamePlaceholder")}
              className="h-11 rounded-md"
              aria-invalid={Boolean(errors.instanceName)}
              {...register("instanceName", {
                onBlur: () => {
                  if (!displayNameEdited.current && !watch("displayName")?.trim()) {
                    setValue(
                      "displayName",
                      suggestDisplayNameFromInstanceName(instanceName),
                      { shouldDirty: true },
                    );
                  }
                },
              })}
            />
            {errors.instanceName ? (
              <p className="text-sm text-brand-magenta-500" role="alert">
                {errors.instanceName.message}
              </p>
            ) : null}
          </div>

          <div className="min-w-0 flex-1 space-y-2">
            <LabelWithHintTooltip
              htmlFor="displayName"
              label={t("displayName")}
              hint={t("displayNameTooltip")}
            />
            <Input
              id="displayName"
              placeholder={t("displayNamePlaceholder")}
              className="h-11 rounded-md"
              {...register("displayName", {
                onChange: () => {
                  displayNameEdited.current = true;
                },
              })}
            />
            {errors.displayName ? (
              <p className="text-sm text-brand-magenta-500" role="alert">
                {errors.displayName.message}
              </p>
            ) : null}
          </div>
        </div>

        <input type="hidden" {...register("organizationId")} />
        <input type="hidden" {...register("projectId")} />

        <div className="space-y-2">
          <LabelWithHintTooltip label={t("region")} hint={t("regionPricingHint")} />
          <Controller
            control={control}
            name="regionId"
            render={({ field }) => (
              <Combobox
                value={field.value}
                onValueChange={(value) => {
                  if (value == null) {
                    return;
                  }
                  field.onChange(value);
                  const form = watch();
                  const prevGpu = form.gpuOfferingId;
                  const patch = sanitizeAfterRegionChange({
                    ...form,
                    regionId: value,
                  });
                  Object.entries(patch).forEach(([k, v]) =>
                    setValue(k as keyof GpuInstanceFormSchema, v as never),
                  );
                  if (prevGpu && patch.gpuOfferingId === "") {
                    setRegionResetMessage(t("regionGpuIncompatible"));
                  } else {
                    setRegionResetMessage(null);
                  }
                }}
                itemToStringLabel={(id) => regionLabel(String(id))}
              >
                <ComboboxInput
                  placeholder={t("regionPlaceholder")}
                  showTrigger
                  showClear={false}
                  className="h-11 w-full rounded-md"
                />
                <ComboboxContent>
                  <ComboboxList>
                    {MOCK_REGIONS.map((r) => {
                      const plans = getOfferingsForRegion(r.id).filter(
                        (o) => o.available,
                      );
                      return (
                        <ComboboxItem
                          key={r.id}
                          value={r.id}
                          disabled={!r.enabled}
                        >
                          <RegionOptionBody
                            label={r.label}
                            gpuAvailable={plans.length > 0}
                            capacityLabel={t("regionGpuCapacity")}
                            statusAvailable={t("regionGpuStatusAvailable")}
                            statusLimited={t("regionGpuStatusLimited")}
                            comingSoon={r.comingSoon}
                            comingSoonLabel={
                              r.comingSoon ? t("regionComingSoon") : undefined
                            }
                          />
                        </ComboboxItem>
                      );
                    })}
                  </ComboboxList>
                </ComboboxContent>
              </Combobox>
            )}
          />
          {regionResetMessage ? (
            <p className="text-sm text-gray-600 dark:text-gray-300" role="status">
              {regionResetMessage}
            </p>
          ) : null}
          {regionId && regionOfferings.length === 0 ? (
            <p className="text-sm text-gray-600 dark:text-gray-300" role="status">
              {t("regionNoGpu")}
            </p>
          ) : null}
          {errors.regionId ? (
            <p className="text-sm text-brand-magenta-500" role="alert">
              {errors.regionId.message}
            </p>
          ) : null}
        </div>

        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <LabelWithHintTooltip label={t("workload")} hint={t("workloadHelper")} />
            <Badge variant="light" color="gray" size="sm">
              {t("optional")}
            </Badge>
          </div>
          <Controller
            control={control}
            name="workloadType"
            render={({ field }) => (
              <WorkloadChips
                ariaLabel={t("workload")}
                value={(field.value ?? "") as WorkloadValue}
                onChange={field.onChange}
                options={workloadOptions}
              />
            )}
          />
        </div>

        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <Label htmlFor="description" className={fieldLabel}>
              {t("descriptionField")}
            </Label>
            <Badge variant="light" color="gray" size="sm">
              {t("optional")}
            </Badge>
          </div>
          <Textarea
            id="description"
            rows={3}
            placeholder={t("descriptionPlaceholder")}
            {...register("description")}
          />
          {description.length > 0 ? (
            <div className="flex justify-end text-muted-foreground-xs">
              <span aria-live="polite">{description.length}/500</span>
            </div>
          ) : null}
          {errors.description ? (
            <p className="text-sm text-brand-magenta-500" role="alert">
              {errors.description.message}
            </p>
          ) : null}
        </div>
      </div>
    </SectionCard>
  );
}