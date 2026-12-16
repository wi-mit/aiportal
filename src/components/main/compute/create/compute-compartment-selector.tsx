"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { listComputeCompartments } from "@/components/main/compute/lib/compartments";
import { idsToSelectItems } from "@/components/main/storage/file-systems/lib/select-items";
import { useTranslations } from "next-intl";
import { useMemo } from "react";
import { useFormContext } from "react-hook-form";
import type { ComputeInstanceFormValues } from "../lib/schema";

export default function ComputeCompartmentSelector() {
  const t = useTranslations("compute.wizard.basic");
  const { watch, setValue } = useFormContext<ComputeInstanceFormValues>();
  const compartmentId = watch("compartmentId");
  const compartments = listComputeCompartments();

  const items = useMemo(
    () =>
      idsToSelectItems(
        compartments.map((c) => ({
          id: c.id,
          label: c.parentHint ? `${c.label} — ${c.parentHint}` : c.label,
        })),
      ),
    [compartments],
  );

  return (
    <Select
      items={items}
      value={compartmentId}
      onValueChange={(v) => {
        if (v) {
          setValue("compartmentId", v, { shouldValidate: true });
        }
      }}
    >
      <SelectTrigger className="w-full">
        <SelectValue placeholder={t("compartmentPlaceholder")} />
      </SelectTrigger>
      <SelectContent className="min-w-(--anchor-width)">
        {items.map((item) => (
          <SelectItem key={item.value} value={item.value}>
            {item.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}