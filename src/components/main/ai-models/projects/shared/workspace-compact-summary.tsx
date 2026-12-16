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
import type { ProjectFormValues, WorkspaceWizardStepId } from "../lib/schema";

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

interface WorkspaceCompactSummaryProps {
  control: Control<ProjectFormValues>;
  mode: "create" | "edit";
  className?: string;
  stepIndex?: number;
  stepTotal?: number;
  currentStepId?: WorkspaceWizardStepId;
  onContinue?: () => void;
  onSubmit?: () => void;
  onBack?: () => void;
  continueDisabled?: boolean;
  nextStepLabel?: string;
  onCancel?: () => void;
}

export default function WorkspaceCompactSummary({
  control,
  mode,
  className,
  stepIndex,
  stepTotal,
  currentStepId,
  onContinue,
  onSubmit,
  onBack,
  continueDisabled,
  nextStepLabel,
  onCancel,
}: WorkspaceCompactSummaryProps) {
  const t = useTranslations("aiModels.projects.wizard.summary");
  const tWizard = useTranslations("aiModels.projects.wizard");
  const values = useWatch({ control }) as ProjectFormValues;
  const [mobileOpen, setMobileOpen] = useState(true);

  const notSelected = t("notSelected");
  const workspaceName = values.workspaceName?.trim() || notSelected;
  const displayName = values.displayName?.trim() || notSelected;
  const description = values.description?.trim() || notSelected;

  const labelCount = values.labelRows.filter((r) => r.key.trim()).length;
  const annotationCount = values.annotationRows.filter((r) => r.key.trim()).length;

  const showBack = Boolean(onBack && currentStepId !== "basic");
  const showSubmit = currentStepId === "metadata" && Boolean(onSubmit);
  const showContinue = !showSubmit && Boolean(onContinue);
  const showPrimaryNav = showSubmit || showContinue;

  const progressAriaLabel =
    stepIndex != null && stepTotal != null
      ? tWizard("stepOfTotal", { current: stepIndex + 1, total: stepTotal })
      : undefined;

  const summaryBody = (
    <div className="space-y-2.5 pb-1">
      <Row label={t("workspaceName")} value={workspaceName} />
      <Row label={t("displayName")} value={displayName} />
      <Row label={t("description")} value={description} />
      <Row
        label={t("labels")}
        value={labelCount > 0 ? t("count", { count: labelCount }) : t("none")}
      />
      <Row
        label={t("annotations")}
        value={annotationCount > 0 ? t("count", { count: annotationCount }) : t("none")}
      />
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
      onCancel={onCancel}
      onPrimaryClick={showSubmit ? onSubmit : onContinue}
      primaryDisabled={continueDisabled}
      primaryLabel={
        showSubmit
          ? mode === "create"
            ? tWizard("createSubmit")
            : tWizard("saveSubmit")
          : (nextStepLabel ?? tWizard("continue"))
      }
      primaryMode={showSubmit ? "submit" : "continue"}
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