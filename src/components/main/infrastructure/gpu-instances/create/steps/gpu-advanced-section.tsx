"use client";

import ChoiceTileField from "@/components/common/choice-tile-field";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { Badge } from "@/components/ui/badge";
import {
  CheckCircleIcon,
  ChevronDownIcon,
  ComputeCpuIcon,
  GearTwoIcon,
  InfoCircleIcon,
  LayerIcon,
} from "@/icons";
import { cn } from "@/utils";
import { Controller, useFormContext } from "react-hook-form";
import { useClientBillingCurrency } from "@/components/main/billing/hooks/use-client-billing-currency";
import { formatUsdDemoAmount } from "@/components/main/billing/lib/money";
import { useTranslations } from "next-intl";
import type { GpuInstanceFormSchema } from "../../lib/schema";
import { getOffering } from "../../lib/compatibility";
import {
  advancedGpuCollapsedSubtitle,
  isPartitionModeSupported,
  listEligiblePartitionProfiles,
} from "../../lib/gpu-allocation";
import type { GpuAllocationMode } from "../../mock/types";

const fieldLabel = "text-sm font-medium text-muted-foreground";

export default function GpuAdvancedSection() {
  const t = useTranslations("gpuInstances.wizard.gpu.advanced");
  const currency = useClientBillingCurrency();
  const {
    control,
    watch,
    setValue,
    formState: { errors },
  } = useFormContext<GpuInstanceFormSchema>();

  const regionId = watch("regionId");
  const offeringId = watch("gpuOfferingId");
  const quantity = watch("gpuQuantity");
  const offering = getOffering(offeringId);
  const partitionSupported = isPartitionModeSupported(offering, regionId);
  const profiles = partitionSupported
    ? listEligiblePartitionProfiles(offeringId, regionId)
    : [];

  if (!partitionSupported) {
    return null;
  }

  const subtitle = advancedGpuCollapsedSubtitle(watch());

  const onAllocationModeChange = (mode: GpuAllocationMode) => {
    setValue("allocationMode", mode, { shouldDirty: true, shouldValidate: true });
    if (mode === "FULL_GPU") {
      setValue("partitionProfileId", "", { shouldDirty: true, shouldValidate: true });
    } else if (mode === "PARTITION") {
      const first = profiles[0]?.id ?? "";
      setValue("partitionProfileId", first, { shouldDirty: true, shouldValidate: true });
    }
  };

  return (
    <Collapsible defaultOpen={false} className="group/advanced">
      <CollapsibleTrigger
        className={cn(
          "flex w-full items-center justify-between gap-3 rounded-md border border-gray-200 bg-white px-3 py-2.5",
          "text-start transition-colors hover:border-brand-300 dark:border-gray-800 dark:bg-white/3 dark:hover:border-brand-500/40",
        )}
      >
        <span className="inline-flex min-w-0 flex-1 items-start gap-2">
          <GearTwoIcon className="mt-0.5 size-4 shrink-0 text-brand-500" aria-hidden />
          <span className="min-w-0">
            <span className="block text-sm font-semibold text-gray-800 dark:text-white/90">
              {t("title")}
            </span>
            <span className="block text-muted-foreground-xs">
              {subtitle.primary} · {subtitle.secondary}
            </span>
          </span>
        </span>
        <ChevronDownIcon
          className="size-4 shrink-0 text-gray-500 transition-transform duration-300 in-data-panel-open:rotate-180 motion-reduce:transition-none"
          aria-hidden
        />
      </CollapsibleTrigger>

      <CollapsibleContent
        panelAnimation="wizard-nested"
        className="mt-3 space-y-4 rounded-md border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-white/3"
      >
        <Controller
          control={control}
          name="allocationMode"
          render={({ field }) => (
            <ChoiceTileField
              label={t("allocationModeTitle")}
              value={field.value}
              onValueChange={(v) => onAllocationModeChange(v as GpuAllocationMode)}
              headerAction={
                <span className="text-muted-foreground-xs">
                  {t("allocationModeDescription")}
                </span>
              }
              options={[
                {
                  value: "FULL_GPU",
                  title: t("fullGpu"),
                  description: t("fullGpuDescription"),
                  icon: <ComputeCpuIcon className="size-5" />,
                },
                {
                  value: "PARTITION",
                  title: t("partition"),
                  description: t("partitionDescription"),
                  icon: <LayerIcon className="size-5" />,
                },
              ]}
            />
          )}
        />
        {errors.allocationMode ? (
          <p className="text-sm text-brand-magenta-500" role="alert">
            {errors.allocationMode.message}
          </p>
        ) : null}

        {watch("allocationMode") === "PARTITION" ? (
          <div
            className={cn(
              "space-y-3 motion-safe:animate-in motion-safe:fade-in motion-safe:duration-200",
            )}
          >
            <Label className={fieldLabel}>{t("partitionProfileTitle")}</Label>
            <Controller
              control={control}
              name="partitionProfileId"
              render={({ field }) => (
                <RadioGroup
                  value={field.value}
                  onValueChange={field.onChange}
                  className="grid gap-2"
                >
                  {profiles.map((profile) => (
                    <label
                      key={profile.id}
                      className={cn(
                        "flex cursor-pointer items-start gap-3 rounded-md border p-3 transition-colors",
                        field.value === profile.id
                          ? "border-brand-500 bg-brand-50/60 dark:border-brand-400 dark:bg-brand-500/10"
                          : "border-gray-200 hover:border-gray-300 dark:border-gray-700",
                      )}
                    >
                      <RadioGroupItem value={profile.id} className="mt-1 shrink-0" />
                      <span className="min-w-0 flex-1">
                        <span className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-semibold text-gray-800 dark:text-white/90">
                            {profile.name}
                          </span>
                          <Badge variant="light" color="gray" size="sm">
                            {profile.vramGb} GB
                          </Badge>
                        </span>
                        <span className="mt-1 block text-xs text-gray-500">
                          {profile.computeAllocation}
                        </span>
                        {profile.hourlyPriceAddon != null ? (
                          <span className="mt-1 block text-xs text-gray-500">
                            {t("partitionPrice", {
                              price: formatUsdDemoAmount(profile.hourlyPriceAddon, currency),
                            })}
                          </span>
                        ) : null}
                      </span>
                      {field.value === profile.id ? (
                        <CheckCircleIcon className="size-4 shrink-0 text-brand-500" />
                      ) : null}
                    </label>
                  ))}
                </RadioGroup>
              )}
            />
            {errors.partitionProfileId ? (
              <p className="text-sm text-brand-magenta-500" role="alert">
                {errors.partitionProfileId.message}
              </p>
            ) : null}
          </div>
        ) : null}

        {quantity > 1 ? (
          <div className="flex gap-2 rounded-md border border-gray-200 bg-brand-50/40 p-3 text-xs text-gray-600 dark:border-gray-800 dark:bg-brand-500/10 dark:text-gray-300">
            <InfoCircleIcon className="size-4 shrink-0 text-brand-500" aria-hidden />
            <p>{t("connectivityNote")}</p>
          </div>
        ) : null}
      </CollapsibleContent>
    </Collapsible>
  );
}