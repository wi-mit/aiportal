"use client";

import { appWizardMetaBadgeProps } from "@/components/common/app-badge-classes";
import KeyValueRow from "@/components/common/key-value-row";
import WizardSummaryFooterActions from "@/components/common/wizard-summary-footer-actions";
import WizardSummaryShell from "@/components/common/wizard-summary-shell";
import { Badge } from "@/components/ui/badge";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { ChevronDownIcon } from "@/icons";
import { cn } from "@/utils";
import { useWatch, type Control } from "react-hook-form";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { getOffering, getRegionLabel } from "../lib/compatibility";
import { endpointCompactSummaryLabel } from "../lib/endpoint-configuration";
import { deriveNetworkAccessMode, getVpcById } from "../lib/network-configuration";
import type { GpuInstanceFormSchema, WizardStepId } from "../lib/schema";
import { SHOW_WIZARD_ESTIMATED_BILLING } from "@/lib/demo-pricing";
import EstimatedCostSummary from "./estimated-cost-summary";
import {
  gpuWizardFooterOutlineActionClass as gpuWizardFooterOutlineActionClass,
  gpuWizardFooterPrimaryActionClass as gpuWizardFooterPrimaryActionClass,
} from "./gpu-button-classes";

interface GpuCompactSummaryProps {
  control: Control<GpuInstanceFormSchema>;
  className?: string;
  stepIndex?: number;
  stepTotal?: number;
  currentStepId?: WizardStepId;
  onContinue?: () => void;
  onLaunch?: () => void;
  onBack?: () => void;
  continueDisabled?: boolean;
  nextStepLabel?: string;
  onSaveDraft?: () => void;
  onCancel?: () => void;
}

export default function GpuCompactSummary({
  control,
  className,
  stepIndex,
  stepTotal,
  currentStepId,
  onContinue,
  onLaunch,
  onBack,
  continueDisabled,
  nextStepLabel,
  onSaveDraft,
  onCancel,
}: GpuCompactSummaryProps) {
  const t = useTranslations("gpuInstances.wizard.compactSummary");
  const tWizard = useTranslations("gpuInstances.wizard");
  const values = useWatch({ control }) as GpuInstanceFormSchema;
  const [mobileOpen, setMobileOpen] = useState(true);
  const notSelected = t("notSelected");

  const offering = getOffering(values.gpuOfferingId ?? "");
  const instanceLabel =
    values.displayName?.trim() || values.instanceName?.trim() || notSelected;
  const gpuLabel = offering
    ? `${offering.name} · ${values.gpuQuantity} GPU`
    : notSelected;
  const vpc = getVpcById(values.vpcId ?? "");
  const accessLabel =
    deriveNetworkAccessMode(values) === "PUBLIC_SSH" ? t("networkPublic") : t("networkPrivate");
  const networkAccess = vpc?.displayName ? `${vpc.displayName} · ${accessLabel}` : accessLabel;
  const endpointState = endpointCompactSummaryLabel(values);
  const endpointLabel =
    endpointState === "disabled"
      ? t("endpointOff")
      : endpointState === "incomplete"
        ? t("endpointNeedsConfig")
        : values.endpointHostname?.trim() || t("endpointOn");

  const showBack = Boolean(onBack && currentStepId !== "basic");
  const showLaunch = currentStepId === "review" && Boolean(onLaunch);
  const showContinue = !showLaunch && Boolean(onContinue);
  const showPrimaryNav = showLaunch || showContinue;

  const progressAriaLabel =
    stepIndex != null && stepTotal != null
      ? tWizard("stepOfTotal", { current: stepIndex + 1, total: stepTotal })
      : undefined;

  const summaryRows = (
    <div className="space-y-2.5 pb-1">
      <KeyValueRow label={t("instance")} value={instanceLabel} />
      <KeyValueRow label={t("gpu")} value={gpuLabel} />
      <KeyValueRow
        label={t("region")}
        value={values.regionId ? getRegionLabel(values.regionId) : notSelected}
      />
      <KeyValueRow
        label={t("storage")}
        value={values.bootDiskSizeGb ? `${values.bootDiskSizeGb} GB` : notSelected}
      />
      <KeyValueRow label={t("network")} value={networkAccess} />
      <KeyValueRow label={t("endpoint")} value={endpointLabel} />
    </div>
  );

  const billingPinned = SHOW_WIZARD_ESTIMATED_BILLING ? (
    <EstimatedCostSummary values={values} compact currentStepId={currentStepId} />
  ) : undefined;

  const renderFooter = (surface: "desktop" | "mobile") => (
    <WizardSummaryFooterActions
      surface={surface}
      outlineActionClass={gpuWizardFooterOutlineActionClass}
      primaryActionClass={gpuWizardFooterPrimaryActionClass}
      backLabel={tWizard("back")}
      saveDraftLabel={tWizard("saveAsDraft")}
      cancelLabel={tWizard("cancel")}
      showBack={showBack}
      showPrimary={showPrimaryNav}
      onBack={onBack}
      onSaveDraft={onSaveDraft}
      onCancel={onCancel}
      onPrimaryClick={showLaunch ? onLaunch : onContinue}
      primaryDisabled={continueDisabled}
      primaryLabel={showLaunch ? tWizard("launch") : (nextStepLabel ?? tWizard("continue"))}
      primaryMode={showLaunch ? "launch" : "continue"}
    />
  );

  const mobileContent = (
    <div className="space-y-2.5">
      {summaryRows}
      <div
        className={cn(
          "space-y-3",
          billingPinned && "border-t border-gray-200 pt-4 dark:border-gray-800",
        )}
      >
        {billingPinned}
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
        body={summaryRows}
        pinnedChrome={billingPinned}
        footer={renderFooter("desktop")}
      />

      <Collapsible open={mobileOpen} onOpenChange={setMobileOpen} className="xl:hidden">
        <CollapsibleTrigger className="flex w-full items-center justify-between rounded-md border border-gray-200 bg-white px-4 py-3 text-sm font-semibold text-brand-500 dark:border-gray-700 dark:bg-gray-900 dark:text-brand-200">
          {t("title")}
          <ChevronDownIcon
            className={cn("size-4 transition-transform", mobileOpen && "rotate-180")}
          />
        </CollapsibleTrigger>
        <CollapsibleContent className="mt-3 rounded-md border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/3">
          {mobileContent}
        </CollapsibleContent>
      </Collapsible>
    </>
  );
}