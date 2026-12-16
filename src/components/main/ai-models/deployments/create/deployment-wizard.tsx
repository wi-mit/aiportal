"use client";

import DashboardPageHero from "@/components/common/dashboard-page-hero";
import LaunchTermsRequiredDialog from "@/components/common/launch-terms-required-dialog";
import {
  appBrandOutlineButtonClass,
  appPrimaryButtonClass,
  appWizardFooterOutlineActionClass,
  appWizardFooterPrimaryActionClass,
} from "@/components/common/app-button-classes";
import WizardPageMobileFooter from "@/components/common/wizard-page-mobile-footer";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import WizardLaunchPaceFooter from "@/components/common/provisioning/wizard-launch-pace-footer";
import { useWizardAccordionStepNavigation } from "@/hooks/use-wizard-accordion-step-navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link, useRouter } from "@/i18n/navigation";
import { FormProvider, useForm } from "react-hook-form";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { getModelById } from "../../lib/model-registry";
import { useAiDeploymentsStore } from "../hooks/use-ai-deployments-store";
import {
  deploymentWizardSchema,
  getDefaultWizardValues,
  stepFieldMap,
  type DeploymentWizardSchema,
  type WizardStepId,
} from "../lib/schema";
import { canDeployModel } from "../../lib/model-helpers";
import DeploymentVerticalStepper from "./deployment-vertical-stepper";
import WizardSummaryAside from "@/components/common/wizard-summary-aside";
import DeploymentWizardSummary from "../shared/deployment-wizard-summary";
import DeploymentAccessStep from "./steps/deployment-access-step";
import DeploymentEndpointStep from "./steps/deployment-endpoint-step";
import DeploymentModelCapacityStep from "./steps/deployment-model-capacity-step";
import DeploymentNetworkingStep from "./steps/deployment-networking-step";
import DeploymentReviewStep from "./steps/deployment-review-step";
import { useDeploymentDraft as draftHook } from "../hooks/use-deployment-draft";
import { fillDeploymentHiddenDefaults } from "../lib/wizard-defaults";

const stepOrder: WizardStepId[] = [
  "endpoint",
  "modelCapacity",
  "networking",
  "accessTags",
  "review",
];

export default function DeploymentWizard() {
  const t = useTranslations("aiModels.deployments.wizard");
  const tCommonWizard = useTranslations("common.wizard");
  const router = useRouter();
  const searchParams = useSearchParams();
  const preselectModel = searchParams.get("model") ?? undefined;
  const { createDeployment } = useAiDeploymentsStore();
  const { loadDraft, saveDraft, clearDraft } = draftHook();

  const [step, setStep] = useState<WizardStepId>("endpoint");
  const [expandedSteps, setExpandedSteps] = useState<WizardStepId[]>(["endpoint"]);
  const [furthestStepIndex, setFurthestStepIndex] = useState(0);
  const [launchOpen, setLaunchOpen] = useState(false);
  const [termsNoticeOpen, setTermsNoticeOpen] = useState(false);
  const [launching, setLaunching] = useState(false);
  const [fastDemoMode, setFastDemoMode] = useState(false);
  const hydrated = useRef(false);

  const defaults = useMemo(
    () => getDefaultWizardValues(preselectModel),
    [preselectModel],
  );

  const methods = useForm<DeploymentWizardSchema>({
    resolver: zodResolver(deploymentWizardSchema),
    defaultValues: defaults,
    mode: "onTouched",
  });

  const steps = useMemo(
    () =>
      stepOrder.map((id, index) => ({
        id,
        number: index + 1,
        label: t(`stepTitles.${id}`),
      })),
    [t],
  );

  const stepIndex = stepOrder.indexOf(step);
  const stepIndexRef = useRef(stepIndex);
  stepIndexRef.current = stepIndex;

  const { wizardScrollPadRef, stepNavigating, goToStep, toggleStepExpanded } =
    useWizardAccordionStepNavigation({
      step,
      expandedSteps,
      setStep,
      setExpandedSteps,
    });

  useEffect(() => {
    if (hydrated.current) return;
    const draft = loadDraft();
    if (draft) {
      methods.reset({ ...defaults, ...draft });
    } else if (preselectModel) {
      methods.reset(getDefaultWizardValues(preselectModel));
    }
    hydrated.current = true;
  }, [defaults, loadDraft, methods, preselectModel]);

  const validateStep = useCallback(async () => {
    const fields = stepFieldMap[step];
    return methods.trigger(fields);
  }, [methods, step]);

  const goNext = useCallback(async () => {
    const ok = await validateStep();
    if (!ok) return;
    const currentStep = stepOrder[stepIndexRef.current];
    if (currentStep === "modelCapacity") {
      const modelId = methods.getValues("modelId");
      const model = getModelById(modelId);
      if (model && !canDeployModel(model)) {
        methods.setError("modelId", { message: t("modelIneligible") });
        return;
      }
    }
    const nextIndex = Math.min(stepIndexRef.current + 1, stepOrder.length - 1);
    const next = stepOrder[nextIndex];
    if (next) {
      setFurthestStepIndex((v) => Math.max(v, nextIndex));
      goToStep(next);
    }
  }, [goToStep, methods, t, validateStep]);

  const goBack = useCallback(() => {
    const prev = stepOrder[Math.max(stepIndexRef.current - 1, 0)];
    goToStep(prev);
  }, [goToStep]);

  const onStepHeaderClick = useCallback(
    (target: WizardStepId) => {
      toggleStepExpanded(target);
    },
    [toggleStepExpanded],
  );

  const onDeploy = async () => {
    if (!methods.getValues().confirmTerms) {
      methods.setError("confirmTerms", { message: t("confirmRequired") });
      setTermsNoticeOpen(true);
      return;
    }
    const filled = fillDeploymentHiddenDefaults(methods.getValues());
    Object.entries(filled).forEach(([key, value]) => {
      methods.setValue(key as keyof DeploymentWizardSchema, value as never, {
        shouldValidate: false,
      });
    });
    const ok = await methods.trigger();
    if (!ok) return;
    setLaunchOpen(true);
  };

  const confirmDeploy = () => {
    if (launching) return;
    setLaunching(true);
    const values = fillDeploymentHiddenDefaults(methods.getValues());
    const record = createDeployment(values, {
      provisioningPace: fastDemoMode ? "fast" : "standard",
    });
    clearDraft();
    setLaunchOpen(false);
    setFastDemoMode(false);
    router.push(`/ai-models/deployments/${record.id}/provisioning`);
  };

  const values = methods.watch();

  const stepContent = useMemo(
    () => ({
      endpoint: <DeploymentEndpointStep />,
      modelCapacity: <DeploymentModelCapacityStep />,
      networking: <DeploymentNetworkingStep />,
      accessTags: <DeploymentAccessStep />,
      review: <DeploymentReviewStep />,
    }),
    [],
  );

  const nextStep = stepOrder[stepIndex + 1];
  const nextStepLabel =
    nextStep != null ? t("nextStep", { step: t(`stepTitles.${nextStep}`) }) : undefined;

  return (
    <FormProvider {...methods}>
      <div ref={wizardScrollPadRef} className="wizard-page-scrollpad pb-2">
        <DashboardPageHero
          breadcrumbLabel={t("breadcrumbLabel")}
          crumbs={[
            { label: t("crumbs.home"), href: "/" },
            { label: t("crumbs.catalog"), href: "/ai-models" },
            { label: t("crumbs.deployments"), href: "/ai-models/deployments" },
            { label: t("crumbs.create") },
          ]}
          title={t("title")}
          subtitle={t("subtitle")}
        />

        <div
          data-wizard-grid=""
          className="grid grid-cols-1 gap-4 xl:grid-cols-12 xl:items-start xl:gap-5"
        >
          <div className="min-w-0 xl:col-span-8">
            <DeploymentVerticalStepper
              steps={steps}
              activeStep={step}
              expandedSteps={expandedSteps}
              furthestStepIndex={furthestStepIndex}
              stepNavigating={stepNavigating}
              onStepClick={onStepHeaderClick}
              ariaLabel={t("stepperLabel")}
              stepContent={stepContent}
            />
          </div>
          <WizardSummaryAside>
            <DeploymentWizardSummary
              values={values}
              stepIndex={stepIndex}
              stepTotal={stepOrder.length}
              currentStepId={step}
              onContinue={() => void goNext()}
              onBack={goBack}
              onDeploy={() => void onDeploy()}
              continueDisabled={launching}
              nextStepLabel={nextStepLabel}
              onSaveDraft={() => saveDraft(methods.getValues())}
              cancelHref="/ai-models/deployments"
            />
          </WizardSummaryAside>
        </div>

        <WizardPageMobileFooter
          outlineActionClass={appWizardFooterOutlineActionClass}
          primaryActionClass={appWizardFooterPrimaryActionClass}
          backLabel={t("back")}
          saveDraftLabel={t("saveAsDraft")}
          cancelLabel={t("cancel")}
          showBack={step !== "endpoint"}
          backDisabled={stepIndex === 0}
          onBack={goBack}
          onSaveDraft={() => saveDraft(methods.getValues())}
          cancelHref="/ai-models/deployments"
          showPrimary
          onPrimaryClick={step === "review" ? () => void onDeploy() : () => void goNext()}
          primaryDisabled={launching}
          primaryLabel={step === "review" ? t("deploy") : (nextStepLabel ?? t("continue"))}
          primaryMode={step === "review" ? "submit" : "continue"}
        />

        <LaunchTermsRequiredDialog
          open={termsNoticeOpen}
          onOpenChange={setTermsNoticeOpen}
          title={tCommonWizard("termsDialogTitle")}
          description={tCommonWizard("termsDialogBody")}
          ackLabel={tCommonWizard("termsDialogAck")}
        />

        <Dialog
          open={launchOpen}
          onOpenChange={(next) => {
            setLaunchOpen(next);
            if (!next) {
              setFastDemoMode(false);
            }
          }}
        >
          <DialogContent className="sm:max-w-lg">
            <DialogHeader>
              <DialogTitle>{t("confirmTitle")}</DialogTitle>
              <DialogDescription>{t("confirmBody")}</DialogDescription>
            </DialogHeader>
            <WizardLaunchPaceFooter
              switchId="deployment-launch-fast-demo-mode"
              fastDemoMode={fastDemoMode}
              onFastDemoModeChange={setFastDemoMode}
              launching={launching}
              onCancel={() => setLaunchOpen(false)}
              onConfirm={confirmDeploy}
              cancelLabel={t("cancel")}
              confirmLabel={t("confirmDeploy")}
              cancelClassName={appBrandOutlineButtonClass}
              confirmClassName={appPrimaryButtonClass}
            />
          </DialogContent>
        </Dialog>
      </div>
    </FormProvider>
  );
}