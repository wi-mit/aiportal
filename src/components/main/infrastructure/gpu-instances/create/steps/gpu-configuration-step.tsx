"use client";

import SectionCard from "@/components/common/section-card";
import { Button } from "@/components/ui/button";
import { gpuCompactOutlineActionClass } from "../../shared/gpu-button-classes";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { RadioGroup } from "@/components/ui/radio-group";
import {
  BoltIcon,
  CheckIcon,
  ChevronDownIcon,
  ClockIcon,
  GearTwoIcon,
} from "@/icons";
import type { ReactNode } from "react";
import { cn } from "@/utils";
import { Controller, useFormContext } from "react-hook-form";
import { useTranslations } from "next-intl";
import { useMemo } from "react";
import { usePrimarySectionCardProps } from "../gpu-wizard-presentation";
import WizardSubsectionHeading from "../wizard-subsection-heading";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useGpuWizardNav } from "../gpu-wizard-nav";
import WizardPrerequisiteHint from "../wizard-prerequisite-hint";
import GpuPlanCard from "../../shared/gpu-plan-card";
import ComputePresetCard from "../../shared/compute-preset-card";
import type { GpuInstanceFormSchema } from "../../lib/schema";
import { getOffering, recommendOfferingForWorkload } from "../../lib/compatibility";
import {
  getComputePresets,
  getSupportedAllocationTypes,
  getSupportedQuantities,
  listOfferingsForRegion,
  sanitizeAfterGpuOfferingChange,
  sanitizeAfterQuantityOrAllocationChange,
} from "../../lib/gpu-configuration";
import type { AllocationType } from "../../mock/types";
import GpuAdvancedSection from "./gpu-advanced-section";
import GpuQuotaStrip from "../../shared/gpu-quota-strip";

type AllocationValue = AllocationType;

function AllocationChips({
  value,
  onChange,
  options,
  ariaLabel,
}: {
  value: AllocationValue;
  onChange: (next: AllocationValue) => void;
  options: { value: AllocationValue; label: string; hint: string; icon: ReactNode }[];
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
            onClick={() => onChange(opt.value)}
            className={cn(
              "inline-flex max-w-full flex-col items-start gap-0.5 rounded-md border px-3 py-2.5 text-start transition-[border-color,background-color] duration-200 motion-reduce:transition-none sm:min-w-40 sm:flex-1",
              selected
                ? "border-brand-500 bg-brand-50 text-brand-600 dark:border-brand-400 dark:bg-brand-500/10 dark:text-brand-200"
                : "border-gray-200 bg-white text-gray-700 hover:border-gray-300 dark:border-gray-700 dark:bg-transparent dark:text-gray-300",
            )}
          >
            <span className="flex w-full items-center gap-1.5">
              <span className="text-muted-foreground" aria-hidden>
                {opt.icon}
              </span>
              <span className="text-sm font-semibold">{opt.label}</span>
              {selected ? (
                <CheckIcon className="ms-auto size-3.5 shrink-0 text-brand-500" aria-hidden />
              ) : null}
            </span>
            <span className="ps-6 text-muted-foreground-xs">{opt.hint}</span>
          </button>
        );
      })}
    </div>
  );
}

export default function GpuConfigurationStep() {
  const t = useTranslations("gpuInstances.wizard.gpu");
  const nav = useGpuWizardNav();
  const primarySection = usePrimarySectionCardProps(t("title"), t("description"));

  const {
    control,
    watch,
    setValue,
    formState: { errors },
  } = useFormContext<GpuInstanceFormSchema>();

  const regionId = watch("regionId");
  const offeringId = watch("gpuOfferingId");
  const workload = watch("workloadType");
  const quantity = watch("gpuQuantity");
  const allocationType = watch("allocationType");

  const offeringViews = useMemo(
    () => (regionId ? listOfferingsForRegion(regionId) : []),
    [regionId],
  );

  const offering = getOffering(offeringId);
  const recommendedId = recommendOfferingForWorkload(workload ?? "", regionId ?? "");

  const quantities =
    offering && regionId ? getSupportedQuantities(offering, regionId) : [];

  const presets =
    offeringId && regionId
      ? getComputePresets(offeringId, quantity, regionId, allocationType)
      : [];

  const allocationTypes = offering
    ? getSupportedAllocationTypes(offering).filter((a) => a !== "RESERVED")
    : (["ON_DEMAND", "PREEMPTIBLE"] as AllocationType[]);

  const onSelectOffering = (id: string) => {
    const view = offeringViews.find((v) => v.offering.id === id);
    if (!view?.selectable) {
      return;
    }
    const patch = sanitizeAfterGpuOfferingChange(watch(), id);
    Object.entries(patch).forEach(([k, v]) =>
      setValue(k as keyof GpuInstanceFormSchema, v as never, {
        shouldDirty: true,
        shouldValidate: true,
      }),
    );
  };

  const onQuantityChange = (qty: number) => {
    setValue("gpuQuantity", qty, { shouldDirty: true, shouldValidate: true });
    const patch = sanitizeAfterQuantityOrAllocationChange({
      ...watch(),
      gpuQuantity: qty,
    });
    Object.entries(patch).forEach(([k, v]) =>
      setValue(k as keyof GpuInstanceFormSchema, v as never, {
        shouldDirty: true,
        shouldValidate: true,
      }),
    );
  };

  const onAllocationTypeChange = (type: AllocationType) => {
    setValue("allocationType", type, { shouldDirty: true, shouldValidate: true });
    if (type !== "PREEMPTIBLE") {
      setValue("preemptibleAcknowledged", false);
    }
    if (type !== "RESERVED") {
      setValue("reservationId", "");
    }
    const patch = sanitizeAfterQuantityOrAllocationChange({
      ...watch(),
      allocationType: type,
    });
    Object.entries(patch).forEach(([k, v]) =>
      setValue(k as keyof GpuInstanceFormSchema, v as never, {
        shouldDirty: true,
        shouldValidate: true,
      }),
    );
  };

  const allocationOptions = [
    {
      value: "ON_DEMAND" as const,
      label: t("allocation.onDemand.title"),
      hint: t("allocation.onDemand.short"),
      icon: <ClockIcon className="size-4" />,
    },
    {
      value: "PREEMPTIBLE" as const,
      label: t("allocation.preemptible.title"),
      hint: t("allocation.preemptible.short"),
      icon: <BoltIcon className="size-4" />,
    },
  ].filter((o) => allocationTypes.includes(o.value as AllocationType));

  return (
    <div className="space-y-3">
      {!regionId ? (
        <div className="space-y-2">
          <WizardPrerequisiteHint message={t("selectRegionFirst")} />
          {nav ? (
            <Button
              type="button"
              variant="link"
              className="h-auto p-0 text-brand-500"
              onClick={() => nav.goToStep("basic")}
            >
              {t("backToBasic")}
            </Button>
          ) : null}
        </div>
      ) : null}

      <SectionCard
        title={primarySection.title}
        description={primarySection.description ?? t("description")}
        className={primarySection.className}
        compact={primarySection.compact}
      >
        <div className="flex flex-col gap-8">
          <section className="space-y-3" aria-labelledby="gpu-choose-heading">
            <WizardSubsectionHeading
              id="gpu-choose-heading"
              title={t("sections.chooseGpu")}
              description={t("sections.chooseGpuDescription")}
            />
            {!regionId ? (
              <p className="text-muted-foreground-sm">{t("regionRequired")}</p>
            ) : offeringViews.length === 0 ? (
              <p className="text-sm text-gray-600 dark:text-gray-300">{t("noOfferings")}</p>
            ) : (
              <Controller
                control={control}
                name="gpuOfferingId"
                render={({ field }) => (
                  <RadioGroup
                    value={field.value}
                    onValueChange={(value) => {
                      field.onChange(value);
                      onSelectOffering(value);
                    }}
                    className="grid items-start gap-3 sm:grid-cols-2"
                    disabled={!regionId}
                  >
                    {offeringViews.map((view) => (
                      <GpuPlanCard
                        key={view.offering.id}
                        view={view}
                        selected={field.value === view.offering.id}
                        recommended={view.offering.id === recommendedId}
                      />
                    ))}
                  </RadioGroup>
                )}
              />
            )}
            {errors.gpuOfferingId ? (
              <p className="text-sm text-brand-magenta-500" role="alert">
                {errors.gpuOfferingId.message}
              </p>
            ) : null}
          </section>

          <section
            className={cn("space-y-4", !offering && "opacity-90")}
            aria-labelledby="gpu-quantity-heading"
          >
            <WizardSubsectionHeading
              id="gpu-quantity-heading"
              title={t("sections.quantityCompute")}
              description={t("sections.quantityComputeDescription")}
            />

            {offering && regionId ? (
              <>
                <div className="space-y-2">
                  <Controller
                    control={control}
                    name="gpuQuantity"
                    render={({ field }) => (
                      <div className="flex flex-wrap gap-2">
                        {quantities.map((q) => (
                          <Button
                            key={q}
                            type="button"
                            variant={field.value === q ? "default" : "outline"}
                            className="min-w-16 rounded-md px-3"
                            size="sm"
                            onClick={() => onQuantityChange(q)}
                          >
                            {t("gpuCount", { count: q })}
                          </Button>
                        ))}
                      </div>
                    )}
                  />
                  {errors.gpuQuantity ? (
                    <p className="text-sm text-brand-magenta-500" role="alert">
                      {errors.gpuQuantity.message}
                    </p>
                  ) : null}
                  <GpuQuotaStrip
                    regionId={regionId}
                    gpuOfferingId={offeringId}
                    gpuQuantity={quantity}
                    compact
                    hideAvailabilityBadge
                  />
                </div>

                <div className="space-y-2">
                  {presets.length === 0 ? (
                    <div className="space-y-2">
                      <p className="text-sm text-gray-600 dark:text-gray-300">
                        {t("noCompatiblePresets")}
                      </p>
                      {nav ? (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          className={cn(gpuCompactOutlineActionClass, "rounded-md")}
                          onClick={() => nav.goToStep("gpu")}
                        >
                          {t("reviseGpu")}
                        </Button>
                      ) : null}
                    </div>
                  ) : (
                    <Controller
                      control={control}
                      name="computeProfileId"
                      render={({ field }) => (
                        <RadioGroup
                          value={field.value}
                          onValueChange={(value) => field.onChange(value)}
                          className="grid items-start gap-3 sm:grid-cols-2"
                        >
                          {presets.map((preset) => (
                            <ComputePresetCard
                              key={preset.id}
                              preset={preset}
                              selected={field.value === preset.id}
                            />
                          ))}
                        </RadioGroup>
                      )}
                    />
                  )}
                  {errors.computeProfileId ? (
                    <p className="text-sm text-brand-magenta-500" role="alert">
                      {errors.computeProfileId.message}
                    </p>
                  ) : null}
                </div>

                <Collapsible defaultOpen={false}>
                  <CollapsibleTrigger
                    className={cn(
                      "flex w-full items-center justify-between gap-2 rounded-md border border-dashed border-gray-200 px-3 py-2 text-sm font-medium text-gray-600 transition-colors hover:border-gray-300 dark:border-gray-700 dark:text-gray-300",
                    )}
                  >
                    <span className="inline-flex items-center gap-2">
                      <GearTwoIcon className="size-4 text-brand-500" aria-hidden />
                      {t("customComputeTitle")}
                    </span>
                    <ChevronDownIcon className="size-4 text-gray-500 transition-transform duration-300 in-data-panel-open:rotate-180 motion-reduce:transition-none" />
                  </CollapsibleTrigger>
                  <CollapsibleContent panelAnimation="wizard-nested" className="pt-2">
                    <p className="text-muted-foreground-xs">
                      {t("customComputeDisabled")}
                    </p>
                  </CollapsibleContent>
                </Collapsible>
              </>
            ) : (
              <p className="text-muted-foreground-sm">{t("quantityPlaceholder")}</p>
            )}
          </section>

          <section
            className={cn("space-y-3", !offering && "opacity-90")}
            aria-labelledby="gpu-allocation-heading"
          >
            <WizardSubsectionHeading
              id="gpu-allocation-heading"
              title={t("sections.allocation")}
              description={t("sections.allocationDescriptionShort")}
            />
            {offering ? (
              <div className="space-y-3">
                <Controller
                  control={control}
                  name="allocationType"
                  render={({ field }) => (
                    <AllocationChips
                      ariaLabel={t("allocationTypeLabel")}
                      value={field.value as AllocationValue}
                      onChange={onAllocationTypeChange}
                      options={allocationOptions}
                    />
                  )}
                />

                {allocationType === "PREEMPTIBLE" ? (
                  <Controller
                    control={control}
                    name="preemptibleAcknowledged"
                    render={({ field }) => (
                      <Alert variant="warning" className="space-y-2 p-3">
                        <AlertDescription>
                          {t("allocation.preemptible.warningShort")}
                        </AlertDescription>
                        <label className="flex items-start gap-2 text-sm text-gray-700 dark:text-gray-300">
                          <Checkbox
                            checked={field.value}
                            onCheckedChange={(checked) =>
                              field.onChange(checked === true)
                            }
                          />
                          <span>{t("allocation.preemptible.acknowledge")}</span>
                        </label>
                        {errors.preemptibleAcknowledged ? (
                          <p className="text-sm text-brand-magenta-500" role="alert">
                            {errors.preemptibleAcknowledged.message}
                          </p>
                        ) : null}
                      </Alert>
                    )}
                  />
                ) : null}

                {errors.allocationType ? (
                  <p className="text-sm text-brand-magenta-500" role="alert">
                    {errors.allocationType.message}
                  </p>
                ) : null}
              </div>
            ) : (
              <p className="text-muted-foreground-sm">{t("allocationPlaceholder")}</p>
            )}
          </section>

          <GpuAdvancedSection />
        </div>
      </SectionCard>
    </div>
  );
}
