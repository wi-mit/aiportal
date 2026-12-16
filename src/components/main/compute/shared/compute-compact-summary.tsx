"use client";

import { appWizardMetaBadgeProps } from "@/components/common/app-badge-classes";
import {
  appWizardFooterOutlineActionClass,
  appWizardFooterPrimaryActionClass,
} from "@/components/common/app-button-classes";
import WizardSummaryFooterActions from "@/components/common/wizard-summary-footer-actions";
import WizardSummaryShell from "@/components/common/wizard-summary-shell";
import { Badge } from "@/components/ui/badge";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { ChevronDownIcon } from "@/icons";
import { cn } from "@/utils";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { useWatch, type Control } from "react-hook-form";
import {
  formatCpuMemory,
  formatGpuConfig,
  getComputeShape,
} from "../catalog/compute-shapes";
import { getCompartmentLabel } from "../lib/compartments";
import { placementEarlyAccessLabelKeys } from "../lib/placement-early-access";
import type { ComputeInstanceFormValues, ComputeWizardStepId } from "../lib/schema";

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-3 text-sm">
      <span className="text-muted-foreground-sm">{label}</span>
      <span className="max-w-[58%] text-end font-medium text-gray-900 dark:text-white/90">
        {value}
      </span>
    </div>
  );
}

interface ComputeCompactSummaryProps {
  control: Control<ComputeInstanceFormValues>;
  className?: string;
  stepIndex?: number;
  stepTotal?: number;
  currentStepId?: ComputeWizardStepId;
  onContinue?: () => void;
  onCreate?: () => void;
  onBack?: () => void;
  continueDisabled?: boolean;
  nextStepLabel?: string;
  onSaveDraft?: () => void;
  onCancel?: () => void;
  pauseMaxHeightUpdates?: boolean;
}

export default function ComputeCompactSummary({
  control,
  className,
  stepIndex,
  stepTotal,
  currentStepId,
  onContinue,
  onCreate,
  onBack,
  continueDisabled,
  nextStepLabel,
  onSaveDraft,
  onCancel,
  pauseMaxHeightUpdates,
}: ComputeCompactSummaryProps) {
  const t = useTranslations("compute.wizard.summary");
  const tWizard = useTranslations("compute.wizard");
  const tCap = useTranslations("compute.capacityType");
  const tBasic = useTranslations("compute.wizard.basic");
  const values = useWatch({ control }) as ComputeInstanceFormValues;
  const placementKeys = placementEarlyAccessLabelKeys(values);
  const [mobileOpen, setMobileOpen] = useState(true);

  const shape = getComputeShape(values.shapeId);
  const notSelected = t("notSelected");

  const showBack = Boolean(onBack && currentStepId !== "basic");
  const showCreate = currentStepId === "review" && Boolean(onCreate);
  const showContinue = !showCreate && Boolean(onContinue);
  const showPrimaryNav = showCreate || showContinue;

  const progressAriaLabel =
    stepIndex != null && stepTotal != null
      ? tWizard("stepOfTotal", { current: stepIndex + 1, total: stepTotal })
      : undefined;

  const summaryBody = (
    <div className="space-y-2.5 pb-1">
      <Row label={t("name")} value={values.instanceName.trim() || notSelected} />
      <Row
        label={t("compartment")}
        value={values.compartmentId ? getCompartmentLabel(values.compartmentId) : notSelected}
      />
      <Row label={t("shape")} value={shape?.displayName ?? notSelected} />
      {shape ? (
        <>
          <Row label={t("gpu")} value={formatGpuConfig(shape)} />
          <Row label={t("cpuMemory")} value={formatCpuMemory(shape)} />
        </>
      ) : null}
      <Row
        label={t("capacity")}
        value={values.capacityType ? tCap(values.capacityType) : notSelected}
      />
      <Row
        label={t("placementPreferences")}
        value={
          placementKeys.length > 0
            ? placementKeys.map((key) => tBasic(key)).join(", ")
            : t("placementDisabled")
        }
      />
      <Row label={t("bootVolume")} value={`${values.bootVolumeSizeGb} GB`} />
      <Row label={t("nfsShares")} value={String(values.nfsMounts.length)} />
      <Row label={t("security")} value={tWizard("confidentialComputing")} />
    </div>
  );

  const renderFooter = (surface: "desktop" | "mobile") => (
    <WizardSummaryFooterActions
      surface={surface}
      outlineActionClass={appWizardFooterOutlineActionClass}
      primaryActionClass={appWizardFooterPrimaryActionClass}
      backLabel={tWizard("back")}
      saveDraftLabel={tWizard("saveAsDraft")}
      cancelLabel={tWizard("cancel")}
      showBack={showBack}
      showPrimary={showPrimaryNav}
      onBack={onBack}
      onSaveDraft={onSaveDraft}
      onCancel={onCancel}
      onPrimaryClick={showCreate ? onCreate : onContinue}
      primaryDisabled={continueDisabled}
      primaryLabel={showCreate ? tWizard("createInstance") : (nextStepLabel ?? tWizard("continue"))}
      primaryMode={showCreate ? "launch" : "continue"}
    />
  );

  const mobileContent = (
    <div className="space-y-2.5">
      {summaryBody}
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
              {tWizard("stepOfTotal", {
                current: stepIndex + 1,
                total: stepTotal,
              })}
            </Badge>
          ) : null
        }
        stepIndex={stepIndex}
        stepTotal={stepTotal}
        progressAriaLabel={progressAriaLabel}
        body={summaryBody}
        footer={renderFooter("desktop")}
        pauseMaxHeightUpdates={pauseMaxHeightUpdates}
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