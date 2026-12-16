"use client";

import FieldLabelWithHint from "@/components/common/field-label-with-hint";
import SectionCard from "@/components/common/section-card";
import PlaygroundSettingRange from "@/components/main/ai-models/playground/playground-setting-range";
import {
  DEPLOYMENT_SCALE_PRESETS,
  getDeploymentScalePreset,
} from "@/components/main/paas-journeys/mock/deployment-scale-presets";
import {
  Combobox,
  ComboboxContent,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@/components/ui/combobox";
import { Field, FieldError } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Link } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import { useMemo, useState } from "react";
import { useFormContext } from "react-hook-form";
import { getModelById, listDeployableModels } from "../../../lib/model-registry";
import {
  getCompatiblePlans,
  getCompatibleRegions,
  getModelVersions,
} from "../../lib/compatibility";
import type { DeploymentWizardSchema } from "../../lib/schema";
import { getComputePlan } from "../../mock/compute-plans";
import { deploymentWizardNestedSectionCardClassName } from "../deployment-wizard-section";
import DeploymentScaleMetricsGrid from "./deployment-scale-metrics-grid";

export default function DeploymentModelCapacityStep() {
  const t = useTranslations("aiModels.deployments.wizard.compute");
  const tDetails = useTranslations("aiModels.deployments.wizard.detailsForm");
  const {
    watch,
    setValue,
    register,
    formState: { errors },
  } = useFormContext<DeploymentWizardSchema>();
  const [showHfToken, setShowHfToken] = useState(false);

  const modelId = watch("modelId");
  const computePlanId = watch("computePlanId");
  const models = listDeployableModels();
  const modelOptions = useMemo(
    () => models.map((entry) => ({ id: entry.id, name: entry.name })),
    [models],
  );
  const modelOptionIds = useMemo(() => modelOptions.map((entry) => entry.id), [modelOptions]);
  const model = modelId ? getModelById(modelId) : undefined;
  const plan = computePlanId ? getComputePlan(computePlanId) : undefined;
  const scaleIndex = watch("deploymentScaleIndex");
  const preset = getDeploymentScalePreset(scaleIndex);

  const onModelChange = (v: string | null) => {
    if (!v) return;
    setValue("modelId", v, { shouldValidate: true });
    const vers = getModelVersions(v);
    setValue("modelVersion", vers[0] ?? "latest", { shouldValidate: true });
    const regions = getCompatibleRegions(v);
    const nextRegion = regions[0]?.id ?? "";
    setValue("regionId", nextRegion, { shouldDirty: true });
    const firstPlan = getCompatiblePlans(v, nextRegion || undefined)[0];
    setValue("computePlanId", firstPlan?.id ?? "", { shouldValidate: true });
    if (firstPlan) {
      setValue("gpuQuantity", firstPlan.gpuQuantity, { shouldValidate: true });
    }
  };

  return (
    <div className="space-y-4">
      <SectionCard
        title={t("sectionModel")}
        compact
        className={deploymentWizardNestedSectionCardClassName}
      >
        <div className="space-y-4">
          <Field className="min-w-0">
            <FieldLabelWithHint
              label={tDetails("model")}
              hint={t("modelFieldHint")}
              useFieldLabel={false}
              required
            />
            <Combobox
              items={modelOptionIds}
              value={modelId || null}
              onValueChange={onModelChange}
              itemToStringLabel={(id) =>
                modelOptions.find((entry) => entry.id === id)?.name ?? String(id)
              }
            >
              <ComboboxInput
                placeholder={t("modelSearchPlaceholder")}
                showTrigger
                className="h-11 w-full rounded-md"
                aria-invalid={Boolean(errors.modelId)}
              />
              <ComboboxContent>
                <ComboboxList>
                  {(id: string) => {
                    const entry = modelOptions.find((option) => option.id === id);
                    if (!entry) return null;
                    return (
                      <ComboboxItem key={entry.id} value={entry.id}>
                        {entry.name}
                      </ComboboxItem>
                    );
                  }}
                </ComboboxList>
              </ComboboxContent>
            </Combobox>
            {errors.modelId ? <FieldError>{t("modelRequired")}</FieldError> : null}
          </Field>
          {model ? (
            <div className="rounded-md border border-gray-200 p-3 dark:border-gray-700">
              <p className="text-sm font-semibold text-gray-800 dark:text-white/90">{model.name}</p>
              <p className="mt-1 text-muted-foreground-xs">
                {t("inferenceSubtitle", {
                  engine: plan?.inferenceEngine ?? "vLLM",
                  modelId: model.id,
                })}
              </p>
            </div>
          ) : (
            <p className="text-muted-foreground-xs">{t("selectModelPrompt")}</p>
          )}
          <p className="text-muted-foreground-xs">
            {t("customModelHint")}{" "}
            <Link href="/ai-models/my-models" className="font-medium text-brand-emphasis hover:underline">
              {t("customModelLink")}
            </Link>
          </p>
          <Field className="min-w-0">
            <div className="flex items-center justify-between gap-2">
              <FieldLabelWithHint label={tDetails("huggingFaceToken")} hint={tDetails("huggingFaceTokenHint")} />
              <button
                type="button"
                className="text-xs font-medium text-brand-500 hover:underline"
                onClick={() => setShowHfToken((v) => !v)}
              >
                {showHfToken ? tDetails("hideToken") : tDetails("showToken")}
              </button>
            </div>
            <Input
              type={showHfToken ? "text" : "password"}
              {...register("huggingFaceToken")}
              placeholder={tDetails("huggingFaceTokenPlaceholder")}
              autoComplete="off"
            />
          </Field>
        </div>
      </SectionCard>

      <SectionCard
        title={t("sectionResources")}
        compact
        className={deploymentWizardNestedSectionCardClassName}
      >
        <div className="space-y-4">
          <Field>
            <FieldLabelWithHint
              label={t("replicas")}
              hint={t("replicasHint")}
              useFieldLabel={false}
            />
            <Input
              type="number"
              min={1}
              value={watch("initialReplicas")}
              onChange={(e) => {
                const next = Math.max(1, Math.floor(Number(e.target.value) || 1));
                setValue("initialReplicas", next, { shouldValidate: true });
                setValue("maxReplicas", next, { shouldValidate: true });
              }}
            />
          </Field>
          <div className="flex items-center justify-between gap-3 rounded-md border border-gray-200 px-3 py-2 dark:border-gray-800">
            <div>
              <p className="text-sm font-medium text-gray-900 dark:text-white/90">
                {t("inferenceMode")}
              </p>
              <p className="text-muted-foreground-xs">{t("inferenceModeHint")}</p>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <span>{t("batch")}</span>
              <Switch
                checked={watch("inferenceMode") === "streaming"}
                onCheckedChange={(on) =>
                  setValue("inferenceMode", on ? "streaming" : "batch", {
                    shouldValidate: true,
                  })
                }
              />
              <span>{t("streaming")}</span>
            </div>
          </div>
          <PlaygroundSettingRange
            label={t("temperature")}
            helper={t("temperatureHint")}
            min={0.1}
            max={1}
            step={0.1}
            value={watch("temperature")}
            onChange={(v) => setValue("temperature", v, { shouldValidate: true })}
          />
          <PlaygroundSettingRange
            label={t("deploymentScale")}
            helper={t("deploymentScaleHint", { label: preset.label })}
            min={0}
            max={DEPLOYMENT_SCALE_PRESETS.length - 1}
            step={1}
            value={scaleIndex}
            onChange={(v) =>
              setValue("deploymentScaleIndex", Math.round(v), { shouldValidate: true })
            }
          />
          <DeploymentScaleMetricsGrid preset={preset} />
        </div>
      </SectionCard>
    </div>
  );
}