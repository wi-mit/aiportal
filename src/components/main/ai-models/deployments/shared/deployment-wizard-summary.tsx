"use client";

import { appWizardMetaBadgeProps } from "@/components/common/app-badge-classes";
import KeyValueRowList from "@/components/common/key-value-row-list";
import WizardSummaryFooterActions from "@/components/common/wizard-summary-footer-actions";
import WizardSummaryShell from "@/components/common/wizard-summary-shell";
import { Badge } from "@/components/ui/badge";
import {
  appWizardFooterOutlineActionClass,
  appWizardFooterPrimaryActionClass,
} from "@/components/common/app-button-classes";
import { getModelById } from "../../lib/model-registry";
import { getComputePlan } from "../mock/compute-plans";
import { SEED_PROJECTS } from "../../projects/mock/seed";
import type { DeploymentWizardSchema, WizardStepId } from "../lib/schema";
import { useTranslations } from "next-intl";

interface DeploymentWizardSummaryProps {
  values: DeploymentWizardSchema;
  stepIndex?: number;
  stepTotal?: number;
  currentStepId?: WizardStepId;
  onContinue?: () => void;
  onBack?: () => void;
  onDeploy?: () => void;
  continueDisabled?: boolean;
  nextStepLabel?: string;
  onSaveDraft?: () => void;
  cancelHref?: string;
}

export default function DeploymentWizardSummary({
  values,
  stepIndex,
  stepTotal,
  currentStepId,
  onContinue,
  onBack,
  onDeploy,
  continueDisabled,
  nextStepLabel,
  onSaveDraft,
  cancelHref,
}: DeploymentWizardSummaryProps) {
  const t = useTranslations("aiModels.deployments.wizard.summary");
  const tWizard = useTranslations("aiModels.deployments.wizard");
  const model = values.modelId ? getModelById(values.modelId) : undefined;
  const plan = values.computePlanId ? getComputePlan(values.computePlanId) : undefined;

  const progressAriaLabel =
    stepIndex != null && stepTotal != null
      ? tWizard("stepOfTotal", { current: stepIndex + 1, total: stepTotal })
      : undefined;

  const workspace =
    SEED_PROJECTS.find((p) => p.id === values.workspaceId)?.workspaceName ?? "—";

  const rows = [
    { label: t("workspace"), value: workspace },
    { label: t("model"), value: model?.name ?? "—" },
    { label: t("gpuNodeType"), value: plan?.gpuModel ?? "—" },
    { label: t("gpus"), value: plan ? String(values.gpuQuantity) : "—" },
    {
      label: t("hfToken"),
      value: values.huggingFaceToken?.trim() ? t("hfTokenSet") : t("hfTokenUnset"),
    },
  ];

  const summaryBody = (
    <>
      <p className="text-xs text-subtext dark:text-gray-300">{t("subtitle")}</p>
      <div className="mt-3">
        <KeyValueRowList rows={rows} />
      </div>
    </>
  );

  const isReview = currentStepId === "review";

  const summaryFooter = (
    <WizardSummaryFooterActions
      surface="desktop"
      outlineActionClass={appWizardFooterOutlineActionClass}
      primaryActionClass={appWizardFooterPrimaryActionClass}
      backLabel={tWizard("back")}
      saveDraftLabel={tWizard("saveAsDraft")}
      cancelLabel={tWizard("cancel")}
      showBack={currentStepId !== "endpoint"}
      onBack={onBack}
      showPrimary={Boolean(onContinue || onDeploy)}
      onSaveDraft={onSaveDraft}
      cancelHref={cancelHref}
      onPrimaryClick={isReview ? onDeploy : onContinue}
      primaryDisabled={continueDisabled}
      primaryLabel={isReview ? tWizard("deploy") : (nextStepLabel ?? tWizard("continue"))}
      primaryMode={isReview ? "submit" : "continue"}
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