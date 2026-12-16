"use client";

import ComputeWizardStepIntro from "../compute-wizard-step-intro";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { FieldError } from "@/components/ui/field";
import { useFormContext } from "react-hook-form";
import { COMPUTE_WIZARD_FIELD_IDS } from "../compute-wizard-scroll";
import ComputeSelectedShapeSummary from "../compute-selected-shape-summary";
import { COMPUTE_PLATFORM_IMAGE } from "../../catalog/resources";
import type { ComputeInstanceFormValues } from "../../lib/schema";
import ShapeSelectDrawer from "../shape-select-drawer";

export default function ComputeShapeStep() {
  const tWizard = useTranslations("compute.wizard");
  const tStep = useTranslations("compute.wizard.shape");
  const {
    watch,
    setValue,
    formState: { errors },
  } = useFormContext<ComputeInstanceFormValues>();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const shapeId = watch("shapeId");

  return (
    <div className="flex max-w-3xl flex-col gap-5">
      <ComputeWizardStepIntro title={tStep("title")} subtitle={tStep("subtitle")} />
      <div className="space-y-6">
        <div
          id={COMPUTE_WIZARD_FIELD_IDS.shapeId}
          data-invalid={Boolean(errors.shapeId)}
        >
          <ComputeSelectedShapeSummary
            shapeId={shapeId}
            changeShapeLabel={tWizard("changeShape")}
            onChangeShape={() => setDrawerOpen(true)}
          />
          <FieldError errors={[errors.shapeId]} />
        </div>

        <FormReadOnlyBlock
          title={tStep("platformImageTitle")}
          value={COMPUTE_PLATFORM_IMAGE.label}
          note={COMPUTE_PLATFORM_IMAGE.note}
        />
      </div>

      <ShapeSelectDrawer
        open={drawerOpen}
        onOpenChange={setDrawerOpen}
        selectedId={shapeId}
        onSelect={(s) => setValue("shapeId", s.id, { shouldValidate: true })}
      />
    </div>
  );
}

function FormReadOnlyBlock({
  title,
  value,
  note,
}: {
  title: string;
  value: string;
  note?: string;
}) {
  return (
    <div className="rounded-lg border border-dashed border-gray-200 px-3 py-2 dark:border-gray-800">
      <p className="text-xs font-medium text-muted-foreground-sm">{title}</p>
      <p className="text-sm font-medium">{value}</p>
      {note ? <p className="text-muted-foreground-xs">{note}</p> : null}
    </div>
  );
}