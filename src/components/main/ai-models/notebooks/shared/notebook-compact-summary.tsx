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
import { estimateNotebookPrice } from "../lib/pricing";
import type { NotebookFormValues, NotebookWizardStepId } from "../lib/schema";
import {
  getGpuNodeType,
  getNotebookComputePlan,
  getNotebookEnvironment,
  getStorageOption,
} from "../mock/catalog";
import { formatMemoryCustomer } from "../lib/memory";
import { resolveProjectContext } from "../lib/records";
import { useClientBillingCurrency } from "@/components/main/billing/hooks/use-client-billing-currency";
import { formatDemoZeroHourly, SHOW_WIZARD_ESTIMATED_BILLING } from "@/lib/demo-pricing";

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

interface NotebookCompactSummaryProps {
  control: Control<NotebookFormValues>;
  className?: string;
  stepIndex?: number;
  stepTotal?: number;
  currentStepId?: NotebookWizardStepId;
  onContinue?: () => void;
  onLaunch?: () => void;
  onBack?: () => void;
  continueDisabled?: boolean;
  nextStepLabel?: string;
  onSaveDraft?: () => void;
  onCancel?: () => void;
}

export default function NotebookCompactSummary({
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
}: NotebookCompactSummaryProps) {
  const t = useTranslations("aiModels.notebooks.wizard.summary");
  const tWizard = useTranslations("aiModels.notebooks.wizard");
  const currency = useClientBillingCurrency();
  const values = useWatch({ control }) as NotebookFormValues;
  const [mobileOpen, setMobileOpen] = useState(true);

  const env = getNotebookEnvironment(values.environmentId);
  const plan = values.computePlanId ? getNotebookComputePlan(values.computePlanId) : undefined;
  const node = getGpuNodeType(values.gpuNodeTypeId);
  const project = values.projectId ? resolveProjectContext(values.projectId) : undefined;
  const storage =
    values.storageMode === "custom" ? getStorageOption(values.workspaceStorageGb) : undefined;
  const pricing = estimateNotebookPrice(values);

  const notSelected = t("notSelected");

  const showBack = Boolean(onBack && currentStepId !== "basic");
  const showLaunch = currentStepId === "review" && Boolean(onLaunch);
  const showContinue = !showLaunch && Boolean(onContinue);
  const showPrimaryNav = showLaunch || showContinue;

  const progressAriaLabel =
    stepIndex != null && stepTotal != null
      ? tWizard("stepOfTotal", { current: stepIndex + 1, total: stepTotal })
      : undefined;

  const summaryBody = (
    <div className="space-y-2.5 pb-1">
      <Row label={t("name")} value={values.technicalName.trim() || notSelected} />
      <Row
        label={t("workspace")}
        value={
          project
            ? `${project.displayName?.trim() ? `${project.displayName} · ` : ""}${project.workspaceName}`
            : notSelected
        }
      />
      <Row label={t("environment")} value={env?.name ?? notSelected} />
      <Row label={t("gpuType")} value={node?.label ?? notSelected} />
      <Row
        label={t("compute")}
        value={
          plan
            ? `${plan.gpuModel ?? plan.name} · ${values.gpuCount} GPU · ${values.vcpuCount} vCPU`
            : `${values.gpuCount} GPU · ${values.vcpuCount} vCPU`
        }
      />
      <Row label={t("memory")} value={formatMemoryCustomer(values.memoryMiB)} />
      <Row
        label={t("storage")}
        value={
          values.storageMode === "custom" && storage
            ? `${storage.sizeGb} GB`
            : t("platformStorage")
        }
      />
      {SHOW_WIZARD_ESTIMATED_BILLING ? (
        <div className="border-t border-gray-200 pt-3 dark:border-gray-800">
          <p className="text-xs text-muted-foreground-xs">{t("priceHint")}</p>
          <p className="mt-1 text-sm font-semibold text-brand-500 dark:text-brand-400">
            {pricing.hasPricing && pricing.totalHourlyUsd != null
              ? t("priceHourly", { amount: formatDemoZeroHourly(currency) })
              : t("priceUnavailable")}
          </p>
        </div>
      ) : null}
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
      onPrimaryClick={showLaunch ? onLaunch : onContinue}
      primaryDisabled={continueDisabled}
      primaryLabel={showLaunch ? tWizard("launch") : (nextStepLabel ?? tWizard("continue"))}
      primaryMode={showLaunch ? "launch" : "continue"}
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