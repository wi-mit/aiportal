"use client";

import { Checkbox } from "@/components/ui/checkbox";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { ChevronDownIcon } from "@/icons";
import { cn } from "@/utils";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { Controller, useFormContext } from "react-hook-form";
import type { ComputeInstanceFormValues } from "../../lib/schema";
import CapacityReservationFields from "./capacity-reservation-fields";
import CapacityTypeCards from "./capacity-type-cards";
import FaultDomainReadonly from "./fault-domain-readonly";
import PlacementEarlyAccessOptions from "./placement-early-access-options";

export default function ComputeBasicAdvancedOptions() {
  const t = useTranslations("compute.wizard.basic");
  const [open, setOpen] = useState(false);
  const { control, watch } = useFormContext<ComputeInstanceFormValues>();
  const capacityType = watch("capacityType");
  const shapeId = watch("shapeId");

  return (
    <Collapsible open={open} onOpenChange={setOpen}>
      <CollapsibleTrigger className="flex w-full items-center justify-between gap-2 rounded-md border border-gray-200 bg-white px-4 py-3 text-start text-sm font-semibold text-gray-800 transition-colors duration-200 hover:border-brand-300 motion-reduce:transition-none dark:border-gray-800 dark:bg-transparent dark:text-white/90 dark:hover:border-brand-500/40">
        <span>{t("advancedOptionsTitle")}</span>
        <ChevronDownIcon
          className={cn(
            "size-4 shrink-0 text-muted-foreground transition-transform duration-200 motion-reduce:transition-none",
            open && "rotate-180",
          )}
          aria-hidden
        />
      </CollapsibleTrigger>
      <CollapsibleContent
        panelAnimation="content-stable"
        className="mt-3 space-y-4 rounded-md border border-gray-200 px-4 py-4 dark:border-gray-800"
      >
        <Controller
          control={control}
          name="capacityType"
          render={({ field }) => <CapacityTypeCards field={field} />}
        />

        <PlacementEarlyAccessOptions />

        {capacityType === "PREEMPTIBLE" ? (
          <Controller
            control={control}
            name="preemptibleDeleteBootOnReclaim"
            render={({ field }) => (
              <label className="flex cursor-pointer items-start gap-2 text-sm">
                <Checkbox
                  checked={field.value}
                  onCheckedChange={(checked) => field.onChange(checked === true)}
                  className="mt-0.5"
                />
                <span className="text-muted-foreground-sm">
                  {t("preemptibleDeleteBootLabel")}
                </span>
              </label>
            )}
          />
        ) : null}

        {capacityType === "CAPACITY_RESERVATION" ? (
          <Controller
            control={control}
            name="capacityReservationId"
            render={({ field }) => (
              <CapacityReservationFields
                value={field.value}
                onChange={field.onChange}
                shapeId={shapeId}
              />
            )}
          />
        ) : null}

        <FaultDomainReadonly />
      </CollapsibleContent>
    </Collapsible>
  );
}