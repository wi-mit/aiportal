import type { ComputeInstanceFormValues } from "./schema";

export type PlacementFlagField =
  | "placementAntiAffinity"
  | "placementResident"
  | "placementCoResident";

const PLACEMENT_SUMMARY_FIELDS = [
  "placementAntiAffinity",
  "placementResident",
  "placementCoResident",
] as const satisfies readonly PlacementFlagField[];

export type PlacementEarlyAccessLabelKey =
  | "placementOptionAntiAffinity"
  | "placementOptionResident"
  | "placementOptionCoResident";

export const placementEarlyAccessLabelKeyByField: Record<
  PlacementFlagField,
  PlacementEarlyAccessLabelKey
> = {
  placementResident: "placementOptionResident",
  placementCoResident: "placementOptionCoResident",
  placementAntiAffinity: "placementOptionAntiAffinity",
};

export function collapsePlacementEarlyAccessSelection(
  form: Pick<ComputeInstanceFormValues, PlacementFlagField>,
): Pick<ComputeInstanceFormValues, PlacementFlagField> {
  return {
    placementAntiAffinity: Boolean(form.placementAntiAffinity),
    placementResident: false,
    placementCoResident: false,
  };
}

export function hasPlacementEarlyAccessSelection(
  form: Pick<
    ComputeInstanceFormValues,
    PlacementFlagField | "placementPreferencesEnabled" | "capacityType"
  >,
): boolean {
  return (
    form.placementAntiAffinity ||
    form.placementResident ||
    form.placementCoResident ||
    form.placementPreferencesEnabled ||
    form.capacityType === "AFFINITY"
  );
}

export function placementEarlyAccessLabelKeys(
  form: Pick<ComputeInstanceFormValues, PlacementFlagField>,
): PlacementEarlyAccessLabelKey[] {
  return PLACEMENT_SUMMARY_FIELDS.filter((field) => form[field]).map(
    (field) => placementEarlyAccessLabelKeyByField[field],
  );
}