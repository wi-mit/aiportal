"use client";

import { appWizardMetaBadgeProps } from "@/components/common/app-badge-classes";
import KeyValueRowList from "@/components/common/key-value-row-list";
import {
  appWizardFooterOutlineActionClass,
  appWizardFooterPrimaryActionClass,
} from "@/components/common/app-button-classes";
import WizardSummaryFooterActions from "@/components/common/wizard-summary-footer-actions";
import WizardSummaryShell from "@/components/common/wizard-summary-shell";
import { Badge } from "@/components/ui/badge";
import { useTranslations } from "next-intl";
import type {
  CustomerModelWizardSchema,
  CustomerModelWizardStepId,
} from "../lib/customer-model-schema";

interface CustomerModelWizardSummaryProps {
  values: CustomerModelWizardSchema;
  stepIndex?: number;
  stepTotal?: number;
  currentStepId?: CustomerModelWizardStepId;
  mode?: "create" | "edit";
  onContinue?: () => void;
  continueDisabled?: boolean;
  nextStepLabel?: string;
  onSaveDraft?: () => void;
  onRegister?: () => void;
  onSaveAndDeploy?: () => void;
  cancelHref?: string;
}

export default function CustomerModelWizardSummary({
  values,
  stepIndex,
  stepTotal,
  currentStepId,
  mode = "create",
  onContinue,
  continueDisabled,
  nextStepLabel,
  onSaveDraft,
  onRegister,
  onSaveAndDeploy,
  cancelHref,
}: CustomerModelWizardSummaryProps) {
  const t = useTranslations("aiModels.myModels.wizard.summary");
  const tWizard = useTranslations("aiModels.myModels.wizard");

  const progressAriaLabel =
    stepIndex != null && stepTotal != null
      ? tWizard("stepOfTotal", { current: stepIndex + 1, total: stepTotal })
      : undefined;

  const rows = [
    { label: t("displayName"), value: values.displayName || "—" },
    { label: t("identifier"), value: values.identifier || "—" },
    { label: t("category"), value: values.category || "—" },
    { label: t("source"), value: values.sourceReference || "—" },
    {
      label: t("capabilities"),
      value: values.capabilities.length ? values.capabilities.join(", ") : "—",
    },
  ];

  const isFinalStep = currentStepId === "capabilities";

  const summaryBody = (
    <>
      <p className="text-xs text-subtext dark:text-gray-300">{t("subtitle")}</p>
      <div className="mt-3">
        <KeyValueRowList rows={rows} />
      </div>
    </>
  );

  const summaryFooter = isFinalStep ? (
    <WizardSummaryFooterActions
      surface="desktop"
      outlineActionClass={appWizardFooterOutlineActionClass}
      primaryActionClass={appWizardFooterPrimaryActionClass}
      backLabel={tWizard("back")}
      saveDraftLabel={tWizard("saveDraft")}
      cancelLabel={tWizard("cancel")}
      onSaveDraft={onSaveDraft}
      cancelHref={cancelHref}
      dualPrimary={{
        outline: {
          label: mode === "edit" ? tWizard("saveChanges") : tWizard("register"),
          onClick: onRegister,
          disabled: continueDisabled,
          variant: "outline",
        },
        primary: {
          label: tWizard("saveAndDeploy"),
          onClick: onSaveAndDeploy,
          disabled: continueDisabled,
          variant: "primary",
        },
      }}
    />
  ) : (
    <WizardSummaryFooterActions
      surface="desktop"
      outlineActionClass={appWizardFooterOutlineActionClass}
      primaryActionClass={appWizardFooterPrimaryActionClass}
      backLabel={tWizard("back")}
      saveDraftLabel={tWizard("saveDraft")}
      cancelLabel={tWizard("cancel")}
      showPrimary
      onSaveDraft={onSaveDraft}
      cancelHref={cancelHref}
      onPrimaryClick={onContinue}
      primaryDisabled={continueDisabled}
      primaryLabel={nextStepLabel ?? tWizard("continue")}
      primaryMode="continue"
    />
  );

  return (
    <WizardSummaryShell
      showOnAllBreakpoints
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
      footer={summaryFooter}
    />
  );
}