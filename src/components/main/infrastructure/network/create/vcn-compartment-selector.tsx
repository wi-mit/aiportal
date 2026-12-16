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
import { Controller, useFormContext } from "react-hook-form";
import type { VcnCreateFormValues } from "../lib/schema";

export default function VcnCompartmentSelector() {
  const t = useTranslations("network.wizard.basic");
  const { control } = useFormContext<VcnCreateFormValues>();
  const compartments = listComputeCompartments();
  const items = useMemo(
    () => idsToSelectItems(compartments.map((c) => ({ id: c.id, label: c.label }))),
    [compartments],
  );

  return (
    <Controller
      control={control}
      name="compartmentId"
      render={({ field }) => (
        <Select items={items} value={field.value} onValueChange={(v) => v && field.onChange(v)}>
          <SelectTrigger>
            <SelectValue placeholder={t("compartmentPlaceholder")} />
          </SelectTrigger>
          <SelectContent>
            {items.map((c) => (
              <SelectItem key={c.value} value={c.value}>
                {c.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}
    />
  );
}