"use client";

import ComputeShapePresetCard from "@/components/main/compute/create/compute-shape-preset-card";
import ShapeSelectDrawer from "@/components/main/compute/create/shape-select-drawer";
import WizardSubsectionHeading from "@/components/main/infrastructure/gpu-instances/create/wizard-subsection-heading";
import NetworkAccessMethodCard from "@/components/main/infrastructure/gpu-instances/shared/network-access-method-card";
import { gpuCompactOutlineActionClass } from "@/components/main/infrastructure/gpu-instances/shared/gpu-button-classes";
import {
  formatCpuMemory,
  getComputeShape,
  type ComputeShape,
} from "@/components/main/compute/catalog/compute-shapes";
import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { RadioGroup } from "@/components/ui/radio-group";
import { ChipIcon, ComputeCpuIcon } from "@/icons";
import { useTranslations } from "next-intl";
import { useCallback, useMemo, useState } from "react";
import { Controller, useFormContext } from "react-hook-form";
import { listMlComputeShapes } from "../../lib/catalog-adapters";
import { estimateMlJobPrice } from "../../lib/pricing";
import { ML_PLATFORM_CPU_SHAPE_ID, type MlJobFormValues } from "../../lib/schema";
import MlWizardStepShell from "../ml-wizard-step-shell";

const ML_GPU_SHAPE_PREDICATE = (shape: ComputeShape) => shape.gpuQuantity >= 1;

export default function MlJobComputeRuntimeStep() {
  const t = useTranslations("mlService.create.wizard.compute");
  const tShapeDrawer = useTranslations("compute.wizard.shapeDrawer");
  const { watch, setValue, register, control } = useFormContext<MlJobFormValues>();
  const computeType = watch("computeType");
  const shapeId = watch("shapeId");
  const environmentId = watch("environmentId");
  const jobType = watch("jobType");
  const [drawerOpen, setDrawerOpen] = useState(false);

  const shapes = useMemo(
    () => listMlComputeShapes({ computeType, environmentId }),
    [computeType, environmentId],
  );

  const cardsToShow = useMemo(() => {
    if (shapeId && !shapes.some((s) => s.id === shapeId)) {
      const selected = getComputeShape(shapeId);
      if (selected && ML_GPU_SHAPE_PREDICATE(selected)) {
        return [selected, ...shapes];
      }
    }
    return shapes;
  }, [shapeId, shapes]);

  const price = estimateMlJobPrice(
    computeType === "cpu" ? ML_PLATFORM_CPU_SHAPE_ID : shapeId,
    t("pricingNotConfigured"),
  );

  const selectedShape = shapeId ? getComputeShape(shapeId) : undefined;

  const onGpuSelect = useCallback(() => {
    setValue("computeType", "gpu", { shouldValidate: true });
    if (!shapeId || !getComputeShape(shapeId)?.gpuQuantity) {
      setValue("shapeId", shapes[0]?.id ?? "VM.H200.2gpu", { shouldValidate: true });
    }
  }, [setValue, shapeId, shapes]);

  return (
    <MlWizardStepShell title={t("title")} description={t("subtitle")}>
      <section className="space-y-3" aria-labelledby="ml-compute-type-heading">
        <WizardSubsectionHeading
          id="ml-compute-type-heading"
          title={t("computeTypeLabel")}
        />
        <div className="grid gap-2 sm:grid-cols-2">
          <NetworkAccessMethodCard
            selected={computeType === "gpu"}
            title={t("gpu")}
            description={t("gpuDesc")}
            icon={<ChipIcon className="size-5" aria-hidden />}
            onSelect={onGpuSelect}
          />
          <NetworkAccessMethodCard
            selected={computeType === "cpu"}
            title={t("cpu")}
            description={t("cpuDesc")}
            icon={<ComputeCpuIcon className="size-5" aria-hidden />}
            onSelect={() => {
              setValue("computeType", "cpu", { shouldValidate: true });
              setValue("shapeId", ML_PLATFORM_CPU_SHAPE_ID);
            }}
          />
        </div>
      </section>

      {computeType === "gpu" ? (
        <section className="space-y-3" aria-labelledby="ml-shape-heading">
          <WizardSubsectionHeading id="ml-shape-heading" title={t("shapeSectionTitle")} />
          {cardsToShow.length > 0 ? (
            <Controller
              control={control}
              name="shapeId"
              render={({ field }) => (
                <RadioGroup
                  value={field.value}
                  onValueChange={(value) => value && field.onChange(value)}
                  className="grid items-start gap-3 sm:grid-cols-2"
                >
                  {cardsToShow.map((shape) => (
                    <ComputeShapePresetCard
                      key={shape.id}
                      shape={shape}
                      selected={field.value === shape.id}
                    />
                  ))}
                </RadioGroup>
              )}
            />
          ) : (
            <p className="text-muted-foreground-sm text-sm">{t("noGpuShapes")}</p>
          )}
          <Button
            type="button"
            variant="outline"
            className={gpuCompactOutlineActionClass}
            onClick={() => setDrawerOpen(true)}
          >
            {tShapeDrawer("browseTitle")}
          </Button>

          {selectedShape ? (
            <dl className="app-surface-card grid gap-2 p-4 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-muted-foreground-xs">{t("cpuRamLabel")}</dt>
                <dd className="font-medium text-gray-900 dark:text-white/90">
                  {formatCpuMemory(selectedShape)}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground-xs">{t("gpusLabel")}</dt>
                <dd className="font-medium text-gray-900 dark:text-white/90">
                  {selectedShape.gpuQuantity}
                </dd>
              </div>
            </dl>
          ) : null}

          <ShapeSelectDrawer
            open={drawerOpen}
            onOpenChange={setDrawerOpen}
            selectedId={shapeId}
            shapePredicate={ML_GPU_SHAPE_PREDICATE}
            onSelect={(shape) => setValue("shapeId", shape.id, { shouldValidate: true })}
          />
        </section>
      ) : (
        <p className="text-muted-foreground-sm text-sm">{t("cpuManagedNote")}</p>
      )}

      {jobType !== "evaluation" ? (
        <section className="space-y-4" aria-labelledby="ml-runtime-heading">
          <WizardSubsectionHeading
            id="ml-runtime-heading"
            title={t("runtimeSectionTitle")}
          />
          <Field>
            <FieldLabel>{t("epochsLabel")}</FieldLabel>
            <Input
              type="number"
              className="h-11 max-w-xs rounded-md"
              {...register("epochs", { valueAsNumber: true })}
            />
          </Field>
          <Field>
            <FieldLabel>{t("batchSizeLabel")}</FieldLabel>
            <Input
              type="number"
              className="h-11 max-w-xs rounded-md"
              {...register("batchSize", { valueAsNumber: true })}
            />
          </Field>
          <Field>
            <FieldLabel>{t("learningRateLabel")}</FieldLabel>
            <Input className="h-11 max-w-xs rounded-md" {...register("learningRate")} />
          </Field>
        </section>
      ) : null}

      <Field>
        <FieldLabel>{t("maxRuntimeLabel")}</FieldLabel>
        <Input
          type="number"
          className="h-11 max-w-xs rounded-md"
          {...register("maxRuntimeHours", { valueAsNumber: true })}
        />
      </Field>

      <p className="text-muted-foreground-sm text-sm">
        {t("priceLabel")}: <span className="font-medium text-gray-900 dark:text-white/90">{price.display}</span>
      </p>
    </MlWizardStepShell>
  );
}