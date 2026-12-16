"use client";

import { CheckCircleIcon } from "@/icons";
import { cn } from "@/utils";
import { useTranslations } from "next-intl";
import { useFormContext } from "react-hook-form";
import {
  NOTEBOOK_ENVIRONMENTS,
  listPlansForSelection,
} from "../../mock/catalog";
import type { NotebookFormValues } from "../../lib/schema";

export default function NotebookEnvironmentComputeStep() {
  const t = useTranslations("aiModels.notebooks.wizard.environmentCompute");
  const { watch, setValue } = useFormContext<NotebookFormValues>();
  const values = watch();
  const regionId = values.regionId;
  const environmentId = values.environmentId;
  const computeType = values.computeType;
  const computePlanId = values.computePlanId;

  const plans = listPlansForSelection(regionId, environmentId, computeType);

  return (
    <div className="flex max-w-3xl flex-col gap-8">
      <section>
        <h2 className="font-duco text-lg font-semibold text-gray-900 dark:text-white/90">
          {t("environmentTitle")}
        </h2>
        <p className="mt-1 text-muted-foreground-sm">{t("environmentSubtitle")}</p>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {NOTEBOOK_ENVIRONMENTS.map((env) => {
            const available = env.supportedRegions.includes(regionId);
            const selected = environmentId === env.id;
            return (
              <button
                key={env.id}
                type="button"
                disabled={!available}
                onClick={() => {
                  setValue("environmentId", env.id, { shouldValidate: true });
                  const nextPlans = listPlansForSelection(regionId, env.id, computeType);
                  if (!nextPlans.some((p) => p.id === computePlanId)) {
                    setValue("computePlanId", nextPlans[0]?.id ?? "", { shouldValidate: true });
                  }
                }}
                className={cn(
                  "relative rounded-md border px-4 py-4 text-start transition-colors",
                  selected && "border-brand-500 bg-brand-50/50 dark:bg-brand-500/10",
                  !selected &&
                    available &&
                    "border-gray-200 hover:border-gray-300 dark:border-gray-800",
                  !available && "cursor-not-allowed opacity-50",
                )}
              >
                {selected ? (
                  <CheckCircleIcon className="absolute end-3 top-3 size-5 text-brand-500" />
                ) : null}
                <p className="font-semibold text-gray-900 dark:text-white/90">{env.name}</p>
                <p className="text-xs font-medium text-brand-500">{env.subtitle}</p>
                <p className="mt-2 text-sm text-muted-foreground-sm">{env.description}</p>
                <p className="mt-2 text-xs text-muted-foreground-xs">
                  Python {env.pythonVersion}
                  {env.frameworkVersion ? ` · ${env.frameworkVersion}` : ""}
                  {env.jupyterLab ? ` · ${t("jupyterLab")}` : ""}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      <section>
        <h2 className="font-duco text-lg font-semibold text-gray-900 dark:text-white/90">
          {t("computeTitle")}
        </h2>
        <p className="mt-1 text-muted-foreground-sm">{t("computeSubtitle")}</p>
        <div className="mt-4 flex flex-wrap gap-2">
          {(["cpu", "gpu"] as const).map((type) => {
            const selected = computeType === type;
            return (
              <button
                key={type}
                type="button"
                onClick={() => {
                  setValue("computeType", type, { shouldValidate: true });
                  const nextPlans = listPlansForSelection(regionId, environmentId, type);
                  setValue("computePlanId", nextPlans[0]?.id ?? "", { shouldValidate: true });
                }}
                className={cn(
                  "rounded-md border px-4 py-2 text-sm font-medium",
                  selected
                    ? "border-brand-500 bg-brand-500 text-white"
                    : "border-gray-200 text-gray-800 dark:border-gray-700 dark:text-gray-100",
                )}
              >
                {t(type)}
              </button>
            );
          })}
        </div>

        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {plans.length === 0 ? (
            <p className="text-sm text-brand-magenta-500">{t("noPlans")}</p>
          ) : (
            plans.map((plan) => {
              const selected = computePlanId === plan.id;
              return (
                <button
                  key={plan.id}
                  type="button"
                  onClick={() => setValue("computePlanId", plan.id, { shouldValidate: true })}
                  className={cn(
                    "rounded-md border px-4 py-4 text-start",
                    selected
                      ? "border-brand-500 bg-brand-50/50 dark:bg-brand-500/10"
                      : "border-gray-200 dark:border-gray-800",
                  )}
                >
                  <p className="font-semibold text-gray-900 dark:text-white/90">{plan.name}</p>
                  <p className="mt-1 text-sm text-muted-foreground-sm">{plan.summary}</p>
                  <p className="mt-2 text-xs text-muted-foreground-xs">
                    {plan.computeType === "gpu"
                      ? t("gpuLine", {
                          model: plan.gpuModel ?? "",
                          vcpu: plan.vcpu,
                          ram: plan.ramGb,
                          vram: plan.vramGb ?? "—",
                        })
                      : t("cpuLine", { vcpu: plan.vcpu, ram: plan.ramGb })}
                  </p>
                </button>
              );
            })
          )}
        </div>
      </section>
    </div>
  );
}