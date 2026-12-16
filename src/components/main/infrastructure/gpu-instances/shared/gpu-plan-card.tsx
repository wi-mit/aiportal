"use client";

import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { RadioGroupItem } from "@/components/ui/radio-group";
import { CheckCircleIcon } from "@/icons";
import { cn } from "@/utils";
import type { GpuAvailability } from "../mock/types";
import type { OfferingRegionView } from "../lib/gpu-configuration";
import {
  readGpuNotifyOfferings,
  setGpuNotifyOffering,
} from "../lib/gpu-availability-notify";
import { useClientBillingCurrency } from "@/components/main/billing/hooks/use-client-billing-currency";
import { formatDemoZeroHourly } from "@/lib/demo-pricing";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useId, useState, type ElementType } from "react";

interface GpuPlanCardProps {
  view: OfferingRegionView;
  selected: boolean;
  recommended?: boolean;
}

const statusColor: Record<
  GpuAvailability,
  "success" | "warning" | "error" | "gray" | "primary"
> = {
  AVAILABLE: "success",
  LIMITED: "primary",
  UNAVAILABLE: "error",
  RESTRICTED: "error",
  UNKNOWN: "gray",
  COMING_SOON: "warning",
};

export default function GpuPlanCard({
  view,
  selected,
  recommended,
}: GpuPlanCardProps) {
  const t = useTranslations("gpuInstances.wizard.gpu");
  const displayCurrency = useClientBillingCurrency();
  const { offering, availability, selectable, statusNote } = view;
  const notifyFieldId = useId();

  const [notifyEnabled, setNotifyEnabled] = useState(false);

  useEffect(() => {
    setNotifyEnabled(readGpuNotifyOfferings().has(offering.id));
  }, [offering.id]);

  const onNotifyChange = useCallback(
    (checked: boolean) => {
      setNotifyEnabled(checked);
      setGpuNotifyOffering(offering.id, checked);
    },
    [offering.id],
  );

  const priceLabel =
    offering.demoHourlyPrice != null
      ? formatDemoZeroHourly(displayCurrency)
      : t("priceUnavailable");

  const Root: ElementType = selectable ? "label" : "div";

  return (
    <Root
      className={cn(
        "relative block rounded-md border p-2.5 pe-8 transition-[border-color,background-color,box-shadow] duration-200 motion-reduce:transition-none",
        selectable
          ? "cursor-pointer hover:border-brand-300 dark:hover:border-brand-500/50"
          : "cursor-default",
        !selectable && "opacity-90",
        selected && selectable
          ? "border-brand-500 bg-brand-50/40 ring-2 ring-brand-500/20 dark:border-brand-400 dark:bg-brand-500/10"
          : "border-gray-200 dark:border-gray-700",
      )}
    >
      {selectable ? (
        <span className="absolute size-px overflow-hidden whitespace-nowrap border-0 p-0 opacity-0">
          <RadioGroupItem
            value={offering.id}
            disabled={!selectable}
            className="size-4 border-0 shadow-none"
            aria-label={offering.name}
          />
        </span>
      ) : null}
      {selected && selectable ? (
        <CheckCircleIcon
          className="pointer-events-none absolute end-2 top-2 z-1 size-4 text-brand-emphasis"
          aria-hidden
        />
      ) : null}
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-x-2 gap-y-1">
        <p className="text-sm leading-5 font-semibold text-gray-900 dark:text-white/90">
          {offering.name}
        </p>
        <div className="flex shrink-0 flex-nowrap items-center justify-end gap-1">
          {recommended && selectable ? (
            <Badge variant="light" color="primary" size="sm">
              {t("recommended")}
            </Badge>
          ) : null}
          <Badge variant="light" color={statusColor[availability]} size="sm">
            {t(`availability.${availability}`)}
          </Badge>
        </div>
        <p className="col-span-2 text-muted-foreground-xs">
          {t("vramLine", { gb: offering.vramGb })}
        </p>
        <p className="col-span-2 text-xs font-medium text-gray-700 dark:text-gray-300">
          {priceLabel}
        </p>
      </div>
      {statusNote && !selectable && availability !== "COMING_SOON" ? (
        <p className="mt-1.5 text-muted-foreground-xs">{statusNote}</p>
      ) : null}
      {!selectable && availability === "UNAVAILABLE" && !statusNote ? (
        <p className="mt-1.5 text-muted-foreground-xs">
          {t("unavailableInRegion")}
        </p>
      ) : null}
      {!selectable ? (
        <div
          className="mt-2 flex items-center gap-2"
          onPointerDown={(e) => e.stopPropagation()}
          onClick={(e) => e.stopPropagation()}
        >
          <Checkbox
            id={notifyFieldId}
            checked={notifyEnabled}
            onCheckedChange={(value) => onNotifyChange(value === true)}
            aria-label={t("notifyWhenAvailable")}
          />
          <Label
            htmlFor={notifyFieldId}
            className="cursor-pointer text-xs font-normal text-gray-600 dark:text-gray-400"
          >
            {t("notifyWhenAvailable")}
          </Label>
        </div>
      ) : null}
    </Root>
  );
}