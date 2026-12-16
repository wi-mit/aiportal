"use client";

import FieldLabelWithHint from "@/components/common/field-label-with-hint";
import { CheckIcon } from "@/icons";
import { cn } from "@/utils";
import { useTranslations } from "next-intl";
import type { ControllerRenderProps } from "react-hook-form";
import type { ComputeInstanceFormValues } from "../../lib/schema";

const capacityCards = ["ON_DEMAND", "PREEMPTIBLE", "CAPACITY_RESERVATION"] as const;

type VisibleCapacityType = (typeof capacityCards)[number];

const cardTitleKey: Record<
  VisibleCapacityType,
  "capacityCardOnDemand" | "capacityCardPreemptible" | "capacityCardReservation"
> = {
  ON_DEMAND: "capacityCardOnDemand",
  PREEMPTIBLE: "capacityCardPreemptible",
  CAPACITY_RESERVATION: "capacityCardReservation",
};

const cardShortKey: Record<
  VisibleCapacityType,
  "onDemandShort" | "preemptibleShort" | "capacityReservationShort"
> = {
  ON_DEMAND: "onDemandShort",
  PREEMPTIBLE: "preemptibleShort",
  CAPACITY_RESERVATION: "capacityReservationShort",
};

const cardDetailKey: Record<
  VisibleCapacityType,
  "onDemandDesc" | "preemptibleDesc" | "capacityReservationDesc"
> = {
  ON_DEMAND: "onDemandDesc",
  PREEMPTIBLE: "preemptibleDesc",
  CAPACITY_RESERVATION: "capacityReservationDesc",
};

interface CapacityTypeCardsProps {
  field: ControllerRenderProps<ComputeInstanceFormValues, "capacityType">;
}

export default function CapacityTypeCards({ field }: CapacityTypeCardsProps) {
  const t = useTranslations("compute.wizard.basic");

  return (
    <div className="space-y-2">
      <FieldLabelWithHint
        label={t("capacityTypeLabel")}
        hint={t("capacityTypeLearnMore")}
        useFieldLabel={false}
      />
      <div
        className="grid auto-rows-fr gap-2 sm:grid-cols-3"
        role="radiogroup"
        aria-label={t("capacityTypeLabel")}
      >
        {capacityCards.map((id) => {
          const selected = field.value === id;
          return (
            <button
              key={id}
              type="button"
              role="radio"
              aria-checked={selected}
              title={t(cardDetailKey[id])}
              onClick={() => field.onChange(id as ComputeInstanceFormValues["capacityType"])}
              className={cn(
                "relative flex h-full flex-col rounded-lg border px-3 py-2.5 text-start transition-[border-color,background-color] duration-200 motion-reduce:transition-none",
                selected
                  ? "border-brand-500 bg-brand-50 dark:border-brand-400 dark:bg-brand-500/10"
                  : "border-gray-200 hover:border-brand-300 dark:border-gray-800 dark:hover:border-brand-500/40",
              )}
            >
              {selected ? (
                <span className="absolute end-2 top-2 text-brand-emphasis">
                  <CheckIcon className="size-4" aria-hidden />
                  <span className="sr-only">{t("capacityCardSelected")}</span>
                </span>
              ) : null}
              <span className="pe-6 text-sm font-semibold leading-snug text-gray-800 dark:text-white/90">
                {t(cardTitleKey[id])}
              </span>
              <p className="mt-0.5 line-clamp-2 text-xs leading-snug text-muted-foreground-sm">
                {t(cardShortKey[id])}
              </p>
            </button>
          );
        })}
      </div>
    </div>
  );
}