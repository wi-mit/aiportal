"use client";

import { appWizardMetaBadgeProps } from "@/components/common/app-badge-classes";
import KeyValueRow from "@/components/common/key-value-row";
import WizardSummaryFooterActions from "@/components/common/wizard-summary-footer-actions";
import WizardSummaryShell from "@/components/common/wizard-summary-shell";
import { Badge } from "@/components/ui/badge";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { getCompartmentLabel } from "@/components/main/compute/lib/compartments";
import { getComputeShape } from "@/components/main/compute/catalog/compute-shapes";
import {
  gpuWizardFooterOutlineActionClass,
  gpuWizardFooterPrimaryActionClass,
} from "@/components/main/infrastructure/gpu-instances/shared/gpu-button-classes";
import { ChevronDownIcon } from "@/icons";
import { cn } from "@/utils";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { useWatch, type Control } from "react-hook-form";
import { getNotebookEnvironment } from "../lib/catalog-adapters";
import { getMlSampleDataset } from "../lib/sample-datasets";
import { estimateMlJobPrice } from "../lib/pricing";
import { summarizeMlFramework } from "../lib/compatibility";
import type { MlJobFormValues, MlJobWizardStepId } from "../lib/schema";

interface MlJobCompactSummaryProps {
  control: Control<MlJobFormValues>;
  className?: string;
  stepIndex?: number;
  stepTotal?: number;
  currentStepId?: MlJobWizardStepId;
  onContinue?: () => void;
  onRun?: () => void;
  onBack?: () => void;
  continueDisabled?: boolean;
  nextStepLabel?: string;
  onSaveDraft?: () => void;
  onCancel?: () => void;
}

export default function MlJobCompactSummary({
  control,
  className,
  stepIndex,
  stepTotal,
  currentStepId,
  onContinue,
  onRun,
  onBack,
  continueDisabled,
  nextStepLabel,
  onSaveDraft,
  onCancel,
}: MlJobCompactSummaryProps) {
  const t = useTranslations("mlService.create.wizard.summary");
  const tCreate = useTranslations("mlService.create");
  const tWizard = useTranslations("mlService.create.wizard");
  const tCompute = useTranslations("mlService.create.wizard.compute");
  const values = useWatch({ control }) as MlJobFormValues;
  const [mobileOpen, setMobileOpen] = useState(true);

  const notSelected = t("notSelected");
  const name = values.name?.trim() || notSelected;
  const compartment = values.compartmentId
    ? getCompartmentLabel(values.compartmentId)
    : notSelected;
  const framework = summarizeMlFramework(values);
  const env = values.environmentId ? getNotebookEnvironment(values.environmentId) : undefined;
  const ds = values.trainingDatasetId
    ? getMlSampleDataset(values.trainingDatasetId)
    : values.evaluationDatasetId
      ? getMlSampleDataset(values.evaluationDatasetId)
      : undefined;
  const shape = values.shapeId ? getComputeShape(values.shapeId) : undefined;
  const price = estimateMlJobPrice(values.shapeId, tCompute("pricingNotConfigured"));

  const showBack = Boolean(onBack && currentStepId !== "basic");
  const showRun = currentStepId === "review" && Boolean(onRun);
  const showContinue = !showRun && Boolean(onContinue);
  const showPrimaryNav = showRun || showContinue;

  const progressAriaLabel =
    stepIndex != null && stepTotal != null
      ? tWizard("stepOfTotal", { current: stepIndex + 1, total: stepTotal })
      : undefined;

  const summaryRows = (
    <div className="space-y-2.5 pb-1">
      <KeyValueRow label={t("name")} value={name} />
      <KeyValueRow label={t("compartment")} value={compartment} />
      <KeyValueRow
        label={t("jobType")}
        value={values.jobType ? t(`jobTypes.${values.jobType}`) : notSelected}
      />
      <KeyValueRow label={t("framework")} value={framework} />
      <KeyValueRow label={t("environment")} value={env?.name ?? notSelected} />
      <KeyValueRow label={t("dataset")} value={ds?.name ?? notSelected} />
      <KeyValueRow label={t("shape")} value={shape?.displayName ?? values.shapeId ?? notSelected} />
      <KeyValueRow label={t("pricing")} value={price.display} />
    </div>
  );

  const renderFooter = (surface: "desktop" | "mobile") => (
    <WizardSummaryFooterActions
      surface={surface}
      outlineActionClass={gpuWizardFooterOutlineActionClass}
      primaryActionClass={gpuWizardFooterPrimaryActionClass}
      backLabel={tWizard("back")}
      saveDraftLabel={tWizard("saveAsDraft")}
      cancelLabel={tCreate("cancel")}
      showBack={showBack}
      showPrimary={showPrimaryNav}
      onBack={onBack}
      onSaveDraft={onSaveDraft}
      onCancel={onCancel}
      onPrimaryClick={showRun ? onRun : onContinue}
      primaryDisabled={continueDisabled}
      primaryLabel={showRun ? tCreate("submit") : (nextStepLabel ?? tWizard("continue"))}
      primaryMode={showRun ? "launch" : "continue"}
    />
  );

  const mobileContent = (
    <div className="space-y-2.5">
      {summaryRows}
      <div className="space-y-3 border-t border-gray-200 pt-4 dark:border-gray-800">
        {renderFooter("mobile")}
      </div>
    </div>
  );

  return (
    <>
      <WizardSummaryShell
        className={className}
        title={t("title")}
        headerAside={
          stepIndex != null && stepTotal != null ? (
            <Badge {...appWizardMetaBadgeProps} className="shrink-0">
              {tWizard("stepOfTotal", { current: stepIndex + 1, total: stepTotal })}
            </Badge>
          ) : null
        }
        stepIndex={stepIndex}
        stepTotal={stepTotal}
        progressAriaLabel={progressAriaLabel}
        body={summaryRows}
        footer={renderFooter("desktop")}
      />

      <Collapsible open={mobileOpen} onOpenChange={setMobileOpen} className="xl:hidden">
        <CollapsibleTrigger className="flex w-full items-center justify-between rounded-md border border-gray-200 bg-white px-4 py-3 text-sm font-semibold text-brand-500 dark:border-gray-700 dark:bg-gray-900 dark:text-brand-200">
          {t("title")}
          <ChevronDownIcon
            className={cn("size-4 transition-transform", mobileOpen && "rotate-180")}
            aria-hidden
          />
        </CollapsibleTrigger>
        <CollapsibleContent className="mt-3 rounded-md border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/3">
          {mobileContent}
        </CollapsibleContent>
      </Collapsible>
    </>
  );
}