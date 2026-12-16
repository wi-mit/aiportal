"use client";

import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useTranslations } from "next-intl";
import { COMPUTE_CAPACITY_RESERVATIONS } from "../../catalog/resources";
import { COMPUTE_WIZARD_FIELD_IDS } from "../compute-wizard-scroll";
import { useFormContext } from "react-hook-form";
import type { ComputeInstanceFormValues } from "../../lib/schema";

interface CapacityReservationFieldsProps {
  value: string | undefined;
  onChange: (v: string) => void;
  shapeId: string;
}

export default function CapacityReservationFields({
  value,
  onChange,
  shapeId,
}: CapacityReservationFieldsProps) {
  const t = useTranslations("compute.wizard.basic");
  const {
    formState: { errors },
  } = useFormContext<ComputeInstanceFormValues>();
  const eligible = COMPUTE_CAPACITY_RESERVATIONS.filter((r) => r.shapeId === shapeId);
  if (!eligible.length) {
    return <p className="text-sm text-brand-magenta-600">{t("noReservations")}</p>;
  }
  const reservationItems = eligible.map((r) => ({
    value: r.id,
    label: `${r.name} (${r.available} available)`,
  }));
  return (
    <Field
      id={COMPUTE_WIZARD_FIELD_IDS.capacityReservationId}
      data-invalid={Boolean(errors.capacityReservationId)}
    >
      <FieldLabel>{t("capacityReservationLabel")}</FieldLabel>
      <Select
        items={reservationItems}
        value={value ?? ""}
        onValueChange={(v) => {
          if (v) {
            onChange(v);
          }
        }}
      >
        <SelectTrigger className="h-9">
          <SelectValue placeholder={t("selectReservationPlaceholder")} />
        </SelectTrigger>
        <SelectContent>
          {eligible.map((r) => (
            <SelectItem key={r.id} value={r.id}>
              {r.name} ({r.available} available)
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <FieldError errors={[errors.capacityReservationId]} />
    </Field>
  );
}