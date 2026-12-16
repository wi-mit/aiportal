import type { CompartmentOption } from "@/components/main/compute/lib/compartments";

export type SelectItemOption = { value: string; label: string };

export function compartmentSelectItems(
  compartments: CompartmentOption[],
  allLabel: string,
): SelectItemOption[] {
  return [
    { value: "all", label: allLabel },
    ...compartments.map((c) => ({ value: c.id, label: c.label })),
  ];
}

export function idsToSelectItems(
  entries: { id: string; label: string }[],
): SelectItemOption[] {
  return entries.map((e) => ({ value: e.id, label: e.label }));
}