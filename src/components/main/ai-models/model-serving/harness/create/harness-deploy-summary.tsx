"use client";

import { appWizardMetaBadgeProps } from "@/components/common/app-badge-classes";
import {
  appWizardFooterOutlineActionClass,
  appWizardFooterPrimaryActionClass,
} from "@/components/common/app-button-classes";
import KeyValueRowList from "@/components/common/key-value-row-list";
import WizardSummaryFooterActions from "@/components/common/wizard-summary-footer-actions";
import WizardSummaryShell from "@/components/common/wizard-summary-shell";
import { Badge } from "@/components/ui/badge";
import {
  HARNESS_CATALOG,
  type CodingStrategy,
  type HarnessId,
} from "@/components/main/paas-journeys/mock/harness-catalog";
import { AIPORTAL_DEMO_MODELS } from "@/components/main/paas-journeys/mock/aiportal-models";
import {
  harnessMonthlyChargeAed,
  isHarnessBundledVoiceModel,
} from "../lib/harness-models";
import { useTranslations } from "next-intl";
import type { HarnessAuthMode, HarnessDeploymentModel } from "../mock/types";
import type { HarnessWizardStepId } from "./harness-deploy-stepper";

interface HarnessDeploySummaryProps {
  harnessId: HarnessId;
  strategy?: CodingStrategy;
  models: HarnessDeploymentModel[];
  endpointName: string;
  compartmentLabel: string;
  authMode: HarnessAuthMode;
  profileSessionCount: number;
  stepIndex: number;
  stepTotal: number;
  currentStepId: HarnessWizardStepId;
  onContinue: () => void;
  onDeploy: () => void;
  onBack: () => void;
  continueDisabled?: boolean;
  nextStepLabel?: string;
}

export default function HarnessDeploySummary({
  harnessId,
  strategy,
  models,
  endpointName,
  compartmentLabel,
  authMode,
  profileSessionCount,
  stepIndex,
  stepTotal,
  currentStepId,
  onContinue,
  onDeploy,
  onBack,
  continueDisabled,
  nextStepLabel,
}: HarnessDeploySummaryProps) {
  const t = useTranslations("aiModels.modelServing.harness.wizard");
  const harness = HARNESS_CATALOG.find((item) => item.id === harnessId);
  const chatModelCount = models.filter((m) => !isHarnessBundledVoiceModel(m.modelId)).length;
  const monthlyCharge = harness
    ? harnessMonthlyChargeAed(harnessId, chatModelCount)
    : 0;

  const isReview = currentStepId === "review";

  return (
    <WizardSummaryShell
      showOnAllBreakpoints
      title={t("summary.title")}
      headerAside={
        <Badge {...appWizardMetaBadgeProps} className="shrink-0">
          {t("stepOfTotal", { current: stepIndex + 1, total: stepTotal })}
        </Badge>
      }
      stepIndex={stepIndex}
      stepTotal={stepTotal}
      progressAriaLabel={t("stepOfTotal", { current: stepIndex + 1, total: stepTotal })}
      body={
        <>
          <p className="text-xs text-subtext dark:text-gray-300">{t("summary.subtitle")}</p>
          <div className="mt-3">
            <KeyValueRowList
              rows={[
                { label: t("summary.endpoint"), value: endpointName.trim() || "—" },
                { label: t("summary.compartment"), value: compartmentLabel || "—" },
                {
                  label: t("summary.harness"),
                  value: harness ? t(`harness.${harness.nameKey}`) : "—",
                },
                ...(strategy
                  ? [{ label: t("strategy"), value: t(`strategies.${strategy}`) }]
                  : []),
                { label: t("summary.auth"), value: t(`auth.modes.${authMode}.title`) },
                { label: t("summary.profile"), value: String(profileSessionCount) },
                {
                  label: t("summary.monthly"),
                  value:
                    monthlyCharge > 0
                      ? t("summary.monthlyValue", { amount: monthlyCharge })
                      : t("models.included"),
                },
              ]}
            />
          </div>
          <div className="mt-3 space-y-1.5">
            <p className="text-xs font-semibold text-gray-700 dark:text-gray-300">
              {t("summary.models")}
            </p>
            {models.map((model) => (
              <div
                key={model.modelId}
                className="flex items-center justify-between gap-2 text-xs text-gray-600 dark:text-gray-300"
              >
                <span className="min-w-0 truncate">
                  {AIPORTAL_DEMO_MODELS.find((m) => m.id === model.modelId)?.name ?? model.modelId}
                  {model.judge ? ` · ${t("models.judge")}` : ""}
                </span>
                <span className="shrink-0 font-medium">
                  {isHarnessBundledVoiceModel(model.modelId)
                    ? t("models.noCharge")
                    : `${t(`sla.${model.sla}`)} · ${t("models.rateValue", {
                        rate: model.outputRatePerMillion.toFixed(2),
                      })}`}
                </span>
              </div>
            ))}
          </div>
        </>
      }
      footer={
        <WizardSummaryFooterActions
          surface="desktop"
          outlineActionClass={appWizardFooterOutlineActionClass}
          primaryActionClass={appWizardFooterPrimaryActionClass}
          backLabel={t("back")}
          saveDraftLabel={t("back")}
          cancelLabel={t("cancel")}
          showBack={stepIndex > 0}
          onBack={onBack}
          cancelHref="/ai-models/agentic-harness"
          showPrimary
          onPrimaryClick={isReview ? onDeploy : onContinue}
          primaryDisabled={continueDisabled}
          primaryLabel={isReview ? t("deploy") : (nextStepLabel ?? t("continue"))}
          primaryMode={isReview ? "launch" : "continue"}
        />
      }
    />
  );
}
