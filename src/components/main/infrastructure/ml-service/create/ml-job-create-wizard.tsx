"use client";

import FloatingToast from "@/components/common/floating-toast";
import LaunchTermsRequiredDialog from "@/components/common/launch-terms-required-dialog";
import DashboardPageHero from "@/components/common/dashboard-page-hero";
import WizardDraftHeroBadge from "@/components/common/wizard-draft-hero-badge";
import WizardPageMobileFooter from "@/components/common/wizard-page-mobile-footer";
import WizardSummaryAside from "@/components/common/wizard-summary-aside";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  gpuBrandOutlineActionClass,
  gpuButtonClassName,
  gpuWizardFooterOutlineActionClass,
  gpuWizardFooterPrimaryActionClass,
} from "@/components/main/infrastructure/gpu-instances/shared/gpu-button-classes";
import { GpuWizardPresentationProvider } from "@/components/main/infrastructure/gpu-instances/create/gpu-wizard-presentation";
import { DEMO_COMPARTMENT_ID } from "@/lib/demo-tenancy";
import { useWizardAccordionStepNavigation } from "@/hooks/use-wizard-accordion-step-navigation";
import { useRouter } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { useMlJobDraft } from "../hooks/use-ml-job-draft";
import { useMlJobsStore } from "../hooks/use-ml-jobs-store";
import {
  validateMlBasicStep,
  validateMlComputeStep,
  validateMlDatasetStep,
  validateMlEnvironmentStep,
} from "../lib/compatibility";
import { readMlJobDraft } from "../lib/draft-storage";
import { buildExampleMlJobFormValues } from "../lib/example-ml-job-form-values";
import {
  ML_JOB_WIZARD_STEPS,
  mlJobStepFieldMap,
  type MlJobFormValues,
  type MlJobWizardStepId,
} from "../lib/schema";
import MlJobCompactSummary from "../shared/ml-job-compact-summary";
import MlJobLaunchConfirmDialog from "./ml-job-launch-confirm-dialog";
import MlJobCreationVerticalStepper from "./ml-job-creation-vertical-stepper";
import { anchorMlJobWizardField } from "./ml-job-wizard-scroll";
import { buildMlJobWizardSteps } from "./ml-job-wizard-stepper";
import MlJobBasicInformationStep from "./steps/basic-information-step";
import MlJobTrainingEnvironmentStep from "./steps/training-environment-step";
import MlJobDatasetOutputStep from "./steps/dataset-output-step";
import MlJobComputeRuntimeStep from "./steps/compute-runtime-step";
import MlJobReviewRunStep from "./steps/review-run-step";

const stepLabelKey: Record<MlJobWizardStepId, string> = {
  basic: "basic",
  environment: "environment",
  dataset: "dataset",
  compute: "compute",
  review: "review",
};

export default function MlJobCreateWizard() {
  const t = useTranslations("mlService.create");
  const tWizard = useTranslations("mlService.create.wizard");
  const tListing = useTranslations("mlService.listing");
  const tSidebar = useTranslations("sidebar.items");
  const tErrors = useTranslations("mlService.create.wizard.errors");
  const tCommonWizard = useTranslations("common.wizard");
  const router = useRouter();
  const searchParams = useSearchParams();
  const { createJob } = useMlJobsStore();
  const { loadDraft, saveDraft, clearDraft } = useMlJobDraft();

  const methods = useForm<MlJobFormValues>({
    defaultValues: buildExampleMlJobFormValues(DEMO_COMPARTMENT_ID),
    mode: "onTouched",
  });

  const [step, setStep] = useState<MlJobWizardStepId>("basic");
  const [expandedSteps, setExpandedSteps] = useState<MlJobWizardStepId[]>(["basic"]);
  const [furthestStepIndex, setFurthestStepIndex] = useState(0);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [launching, setLaunching] = useState(false);
  const [launchOpen, setLaunchOpen] = useState(false);
  const [fastDemoMode, setFastDemoMode] = useState(false);
  const [hasDraft, setHasDraft] = useState(false);
  const [draftToast, setDraftToast] = useState(false);
  const [draftSavedToast, setDraftSavedToast] = useState(false);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [discardOpen, setDiscardOpen] = useState(false);
  const [termsNoticeOpen, setTermsNoticeOpen] = useState(false);
  const cloneParam = searchParams.get("clone");

  useEffect(() => {
    const draft = cloneParam ? readMlJobDraft() : loadDraft();
    if (draft?.values) {
      methods.reset(draft.values);
      setStep(draft.step);
      setExpandedSteps([draft.step]);
      setFurthestStepIndex(draft.furthestStepIndex ?? 0);
      setHasDraft(true);
      if (!cloneParam) {
        setDraftToast(true);
      }
    }
  }, [cloneParam, loadDraft, methods]);

  const stepIndex = ML_JOB_WIZARD_STEPS.indexOf(step);
  const stepIndexRef = useRef(stepIndex);
  stepIndexRef.current = stepIndex;
  const pendingFieldScrollRef = useRef<string | null>(null);

  const { wizardScrollPadRef, stepNavigating, goToStep, toggleStepExpanded } =
    useWizardAccordionStepNavigation({
      step,
      expandedSteps,
      setStep,
      setExpandedSteps,
      pendingFieldAnchorIdRef: pendingFieldScrollRef,
      onFieldAnchor: anchorMlJobWizardField,
    });

  const steps = useMemo(
    () => buildMlJobWizardSteps((id) => tWizard(`steps.${stepLabelKey[id]}`)),
    [tWizard],
  );

  const navigateToStep = useCallback(
    (target: MlJobWizardStepId) => {
      setSubmitError(null);
      goToStep(target);
    },
    [goToStep],
  );

  const validateCurrent = useCallback(async () => {
    const fields = mlJobStepFieldMap[step];
    await methods.trigger(fields);
    const values = methods.getValues();
    let issues: ReturnType<typeof validateMlBasicStep> = [];
    if (step === "basic") {
      issues = validateMlBasicStep(values);
    } else if (step === "environment") {
      issues = validateMlEnvironmentStep(values);
    } else if (step === "dataset") {
      issues = validateMlDatasetStep(values);
    } else if (step === "compute") {
      issues = validateMlComputeStep(values);
    } else if (step === "review") {
      issues = [
        ...validateMlBasicStep(values),
        ...validateMlEnvironmentStep(values),
        ...validateMlDatasetStep(values),
        ...validateMlComputeStep(values),
      ];
      if (!values.termsAccepted) {
        issues.push({ messageKey: "termsRequired", blocking: true, field: "termsAccepted" });
      }
    }
    const blocking = issues.filter((i) => i.blocking);
    if (blocking.length) {
      const key = blocking[0]?.messageKey ?? "validation";
      setSubmitError(tErrors(key));
      return false;
    }
    setSubmitError(null);
    return true;
  }, [methods, step, tErrors]);

  const goNext = useCallback(async () => {
    if (!(await validateCurrent())) {
      return;
    }
    const currentIndex = stepIndexRef.current;
    const next = ML_JOB_WIZARD_STEPS[currentIndex + 1];
    if (next) {
      const nextFurthest = Math.max(furthestStepIndex, currentIndex + 1);
      setFurthestStepIndex(nextFurthest);
      navigateToStep(next);
    }
  }, [furthestStepIndex, navigateToStep, validateCurrent]);

  const goBack = () => {
    const prev = ML_JOB_WIZARD_STEPS[stepIndex - 1];
    if (prev) {
      navigateToStep(prev);
    }
  };

  const onSaveDraft = () => {
    saveDraft(methods.getValues(), step, furthestStepIndex);
    setHasDraft(true);
    setDraftSavedToast(true);
  };

  const requestCancel = useCallback(() => {
    if (methods.formState.isDirty || hasDraft) {
      setCancelOpen(true);
      return;
    }
    router.push("/infrastructure/ml-service");
  }, [hasDraft, methods.formState.isDirty, router]);

  const onLaunch = useCallback(async () => {
    if (launching) {
      return;
    }
    if (!methods.getValues().termsAccepted) {
      methods.setError("termsAccepted", { message: tErrors("termsRequired") });
      setTermsNoticeOpen(true);
      return;
    }
    if (!(await validateCurrent())) {
      return;
    }
    setLaunchOpen(true);
  }, [launching, methods, tErrors, validateCurrent]);

  const confirmLaunch = useCallback(() => {
    if (launching) {
      return;
    }
    setLaunching(true);
    try {
      const values = methods.getValues();
      const record = createJob(
        {
          name: values.name.trim(),
          compartmentId: values.compartmentId,
          values,
        },
        { provisioningPace: fastDemoMode ? "fast" : "standard" },
      );
      clearDraft();
      setHasDraft(false);
      setLaunchOpen(false);
      setFastDemoMode(false);
      router.push(`/infrastructure/ml-service/${record.id}/provisioning`);
    } catch {
      setSubmitError(t("errors.launchFailed"));
      setLaunching(false);
    }
  }, [clearDraft, createJob, fastDemoMode, launching, methods, router, t]);

  const nextStep = ML_JOB_WIZARD_STEPS[stepIndex + 1];
  const nextStepLabel =
    nextStep != null
      ? tWizard("nextStep", { step: tWizard(`steps.${stepLabelKey[nextStep]}`) })
      : undefined;

  const stepContent = useMemo(
    () => ({
      basic: <MlJobBasicInformationStep />,
      environment: <MlJobTrainingEnvironmentStep />,
      dataset: <MlJobDatasetOutputStep />,
      compute: <MlJobComputeRuntimeStep />,
      review: <MlJobReviewRunStep />,
    }),
    [],
  );

  const onStepHeaderClick = useCallback(
    (target: MlJobWizardStepId) => {
      toggleStepExpanded(target);
    },
    [toggleStepExpanded],
  );

  return (
    <FormProvider {...methods}>
      <GpuWizardPresentationProvider value="accordion">
      <div ref={wizardScrollPadRef} className="wizard-page-scrollpad pb-2">
        <DashboardPageHero
          breadcrumbLabel={t("breadcrumbLabel")}
          crumbs={[
            { label: tListing("crumbs.home"), href: "/" },
            { label: tSidebar("aiModels") },
            {
              label: tListing("crumbs.mlService"),
              href: "/infrastructure/ml-service",
            },
            { label: t("crumbs.create") },
          ]}
          title={t("title")}
          subtitle={t("subtitle")}
        action={<MlWizardHeroBadges hasDraft={hasDraft} tWizard={tWizard} t={t} />}
        />

        <FloatingToast
          open={draftToast}
          title={tWizard("draftBadge")}
          onDismiss={() => setDraftToast(false)}
        />
        <FloatingToast
          open={draftSavedToast}
          title={tWizard("draftSavedToast")}
          onDismiss={() => setDraftSavedToast(false)}
        />

        <div
          data-wizard-grid=""
          className="grid grid-cols-1 gap-4 xl:grid-cols-12 xl:items-start xl:gap-5"
        >
          <div className="min-w-0 xl:col-span-8">
            <MlJobCreationVerticalStepper
              steps={steps}
              activeStep={step}
              expandedSteps={expandedSteps}
              furthestStepIndex={furthestStepIndex}
              stepNavigating={stepNavigating}
              onStepClick={onStepHeaderClick}
              ariaLabel={tWizard("stepperLabel")}
              stepContent={stepContent}
              requiredStepIds={ML_JOB_WIZARD_STEPS.filter((s) => s !== "review")}
              submitError={submitError}
            />
          </div>
          <WizardSummaryAside>
            <MlJobCompactSummary
              control={methods.control}
              stepIndex={stepIndex}
              stepTotal={ML_JOB_WIZARD_STEPS.length}
              currentStepId={step}
              onBack={goBack}
              onContinue={() => void goNext()}
              onRun={() => void onLaunch()}
              continueDisabled={launching}
              nextStepLabel={nextStepLabel}
              onSaveDraft={onSaveDraft}
              onCancel={requestCancel}
            />
          </WizardSummaryAside>
        </div>

        <WizardPageMobileFooter
          outlineActionClass={gpuWizardFooterOutlineActionClass}
          primaryActionClass={gpuWizardFooterPrimaryActionClass}
          backLabel={tWizard("back")}
          saveDraftLabel={tWizard("saveAsDraft")}
          cancelLabel={t("cancel")}
          showBack={step !== "basic"}
          onBack={goBack}
          onSaveDraft={onSaveDraft}
          onCancel={requestCancel}
          showPrimary
          onPrimaryClick={
            step === "review" ? () => void onLaunch() : () => void goNext()
          }
          primaryDisabled={launching}
          primaryLabel={
            step === "review" ? t("submit") : (nextStepLabel ?? tWizard("continue"))
          }
          primaryMode={step === "review" ? "launch" : "continue"}
          extraOutlineActions={
            hasDraft ? (
              <Button
                type="button"
                variant="ghost"
                className={gpuButtonClassName({ variant: "ghost" })}
                onClick={() => setDiscardOpen(true)}
              >
                {tWizard("discardDraft")}
              </Button>
            ) : undefined
          }
        />

        <MlJobLaunchConfirmDialog
          open={launchOpen}
          onOpenChange={(next) => {
            setLaunchOpen(next);
            if (!next) {
              setFastDemoMode(false);
            }
          }}
          values={methods.getValues()}
          launching={launching}
          fastDemoMode={fastDemoMode}
          onFastDemoModeChange={setFastDemoMode}
          onConfirm={confirmLaunch}
        />
      </div>
      </GpuWizardPresentationProvider>

      <LaunchTermsRequiredDialog
        open={termsNoticeOpen}
        onOpenChange={setTermsNoticeOpen}
        title={tCommonWizard("termsDialogTitle")}
        description={tCommonWizard("termsDialogBody")}
        ackLabel={tCommonWizard("termsDialogAck")}
      />

      <Dialog open={cancelOpen} onOpenChange={setCancelOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{tWizard("cancelDialog.title")}</DialogTitle>
            <DialogDescription>{tWizard("cancelDialog.body")}</DialogDescription>
          </DialogHeader>
          <DialogFooter className="flex flex-col gap-2 sm:flex-row sm:justify-end">
            <Button
              type="button"
              className={gpuBrandOutlineActionClass}
              onClick={() => setCancelOpen(false)}
            >
              {tWizard("cancelDialog.keepEditing")}
            </Button>
            <Button
              type="button"
              className={gpuBrandOutlineActionClass}
              onClick={() => {
                onSaveDraft();
                setCancelOpen(false);
                router.push("/infrastructure/ml-service");
              }}
            >
              {tWizard("cancelDialog.saveDraft")}
            </Button>
            <Button
              type="button"
              variant="destructive"
              className={gpuButtonClassName({ variant: "destructive" })}
              onClick={() => {
                clearDraft();
                setCancelOpen(false);
                router.push("/infrastructure/ml-service");
              }}
            >
              {tWizard("cancelDialog.discard")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={discardOpen} onOpenChange={setDiscardOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{tWizard("discardDialog.title")}</DialogTitle>
            <DialogDescription>{tWizard("discardDialog.body")}</DialogDescription>
          </DialogHeader>
          <DialogFooter className="flex flex-col gap-2 sm:flex-row sm:justify-end">
            <Button
              type="button"
              className={gpuBrandOutlineActionClass}
              onClick={() => setDiscardOpen(false)}
            >
              {tWizard("discardDialog.cancel")}
            </Button>
            <Button
              type="button"
              variant="destructive"
              className={gpuButtonClassName({ variant: "destructive" })}
              onClick={() => {
                clearDraft();
                methods.reset(buildExampleMlJobFormValues(DEMO_COMPARTMENT_ID));
                setHasDraft(false);
                setDiscardOpen(false);
                setStep("basic");
                setExpandedSteps(["basic"]);
                setFurthestStepIndex(0);
              }}
            >
              {tWizard("discardDialog.confirm")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </FormProvider>
  );
}

function MlWizardHeroBadges({
  hasDraft,
  tWizard,
  t,
}: {
  hasDraft: boolean;
  tWizard: ReturnType<typeof useTranslations>;
  t: ReturnType<typeof useTranslations>;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <WizardDraftHeroBadge
        hasDraft={hasDraft}
        draftLabel={tWizard("draftBadge")}
        newLabel={tWizard("newBadge")}
      />
    </div>
  );
}