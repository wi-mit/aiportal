"use client";

import { listComputeCompartments } from "@/components/main/compute/lib/compartments";
import NetworkAccessMethodCard from "@/components/main/infrastructure/gpu-instances/shared/network-access-method-card";
import { idsToSelectItems } from "@/components/main/storage/file-systems/lib/select-items";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { BarChartIcon, BrainIcon, TaskIcon } from "@/icons";
import { useTranslations } from "next-intl";
import { useMemo } from "react";
import { useFormContext } from "react-hook-form";
import MlWizardStepShell, { mlWizardFieldLabel } from "../ml-wizard-step-shell";
import type { MlJobFormValues } from "../../lib/schema";
import type { MlJobType } from "../../mock/types";

export default function MlJobBasicInformationStep() {
  const t = useTranslations("mlService.create.wizard.basic");
  const {
    register,
    watch,
    setValue,
    formState: { errors },
  } = useFormContext<MlJobFormValues & { compartmentId: string }>();
  const jobType = watch("jobType");

  const selectType = (type: MlJobType) => setValue("jobType", type, { shouldValidate: true });

  return (
    <MlWizardStepShell title={t("title")} description={t("subtitle")}>
      <div className="flex flex-col gap-4 sm:flex-row sm:gap-4">
        <div className="min-w-0 flex-1 space-y-2">
          <Label htmlFor="ml-job-name" className={mlWizardFieldLabel}>
            {t("nameLabel")}
          </Label>
          <Input
            id="ml-job-name"
            className="h-11 rounded-md"
            placeholder={t("namePlaceholder")}
            aria-invalid={Boolean(errors.name)}
            {...register("name")}
          />
          {errors.name ? (
            <p className="text-sm text-brand-magenta-500" role="alert">
              {String(errors.name.message)}
            </p>
          ) : null}
        </div>

        <div className="min-w-0 flex-1 space-y-2">
          <Label htmlFor="ml-job-display-name" className={mlWizardFieldLabel}>
            {t("displayNameLabel")}
          </Label>
          <Input
            id="ml-job-display-name"
            className="h-11 rounded-md"
            placeholder={t("displayNamePlaceholder")}
            {...register("displayName")}
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label className={mlWizardFieldLabel}>{t("compartmentLabel")}</Label>
        <CompartmentSelect />
      </div>

      <div className="space-y-2">
        <Label className={mlWizardFieldLabel}>{t("jobTypeLabel")}</Label>
        <div className="grid gap-2 sm:grid-cols-3">
          <NetworkAccessMethodCard
            selected={jobType === "training"}
            title={t("jobTypeTraining")}
            description={t("jobTypeTrainingDesc")}
            icon={<TaskIcon className="size-5" aria-hidden />}
            onSelect={() => selectType("training")}
          />
          <NetworkAccessMethodCard
            selected={jobType === "fine_tuning"}
            title={t("jobTypeFineTuning")}
            description={t("jobTypeFineTuningDesc")}
            icon={<BrainIcon className="size-5" aria-hidden />}
            onSelect={() => selectType("fine_tuning")}
          />
          <NetworkAccessMethodCard
            selected={jobType === "evaluation"}
            title={t("jobTypeEvaluation")}
            description={t("jobTypeEvaluationDesc")}
            icon={<BarChartIcon className="size-5" aria-hidden />}
            onSelect={() => selectType("evaluation")}
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="ml-job-description" className={mlWizardFieldLabel}>
          {t("descriptionLabel")}
        </Label>
        <Textarea
          id="ml-job-description"
          rows={3}
          className="rounded-md"
          placeholder={t("descriptionPlaceholder")}
          {...register("description")}
        />
      </div>
    </MlWizardStepShell>
  );
}

function CompartmentSelect() {
  const t = useTranslations("mlService.create.wizard.basic");
  const { watch, setValue } = useFormContext<MlJobFormValues>();
  const compartmentId = watch("compartmentId");

  const items = useMemo(() => {
    const compartments = listComputeCompartments();
    return idsToSelectItems(
      compartments.map((c) => ({
        id: c.id,
        label: c.parentHint ? `${c.label} — ${c.parentHint}` : c.label,
      })),
    );
  }, []);

  return (
    <Select
      value={compartmentId}
      onValueChange={(value) => {
        if (value) {
          setValue("compartmentId", value, { shouldValidate: true });
        }
      }}
    >
      <SelectTrigger className="h-11 w-full rounded-md">
        <SelectValue placeholder={t("compartmentPlaceholder")} />
      </SelectTrigger>
      <SelectContent>
        {items.map((item) => (
          <SelectItem key={item.value} value={item.value}>
            {item.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}