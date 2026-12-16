"use client";

import DashboardPageHero from "@/components/common/dashboard-page-hero";
import WizardDraftHeroBadge from "@/components/common/wizard-draft-hero-badge";
import FloatingToast from "@/components/common/floating-toast";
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
import { useRouter } from "@/i18n/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useWizardAccordionStepNavigation } from "@/hooks/use-wizard-accordion-step-navigation";
import { useSearchParams } from "next/navigation";
import { FormProvider, useForm } from "react-hook-form";
import {
  validateComputeCompatibility,
  validateEnvironmentStep,
  validateStorageCompatibility,
} from "../lib/compatibility";
import { buildExampleNotebookFormValues } from "../lib/example-notebook-form-values";
import {
  NOTEBOOK_WIZARD_STEPS,
  notebookFormSchema,
  notebookStepFieldMap,
  migrateNotebookFormValues,
  type NotebookFormValues,
  type NotebookWizardStepId,
} from "../lib/schema";
import { useNotebookDraft } from "../hooks/use-notebook-draft";
import { useNotebooksStore } from "../hooks/use-notebooks-store";
import WizardSummaryAside from "@/components/common/wizard-summary-aside";
import NotebookCompactSummary from "../shared/notebook-compact-summary";
import NotebookCreationVerticalStepper from "./notebook-creation-vertical-stepper";
import { anchorNotebookWizardField } from "./notebook-wizard-scroll";
import { buildNotebookWizardSteps } from "./notebook-wizard-stepper";
import NotebookBasicInformationStep from "./steps/basic-information-step";
import NotebookComputeStep from "./steps/compute-step";
import NotebookEnvironmentStep from "./steps/environment-step";
import NotebookReviewLaunchStep from "./steps/review-launch-step";
import NotebookStorageAccessStep from "./steps/storage-access-step";
import { resolveProjectContext } from "../lib/records";

const stepLabelKey: Record<NotebookWizardStepId, string> = {
  basic: "basic",
  environment: "environment",
  compute: "compute",
  storage: "storage",
  review: "review",
};

export default function NotebookWizard() {
  const t = useTranslations("aiModels.notebooks.wizard");
  const tCommonWizard = useTranslations("common.wizard");
  const router = useRouter();
  const { createNotebook } = useNotebooksStore();
  const { loadDraft, saveDraft, clearDraft } = useNotebookDraft();

  const [hasDraft, setHasDraft] = useState(false);
  const [showDraftRestoredToast, setShowDraftRestoredToast] = useState(false);

  const searchParams = useSearchParams();

  const methods = useForm<NotebookFormValues>({
    resolver: zodResolver(notebookFormSchema),
    defaultValues: migrateNotebookFormValues(buildExampleNotebookFormValues()),
    mode: "onTouched",
  });

  const [step, setStep] = useState<NotebookWizardStepId>("basic");
  const [expandedSteps, setExpandedSteps] = useState<NotebookWizardStepId[]>(
    () => ["basic"],
  );
  const [furthestStepIndex, setFurthestStepIndex] = useState(0);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [termsNoticeOpen, setTermsNoticeOpen] = useState(false);
  const [launchOpen, setLaunchOpen] = useState(false);
  const [fastDemoMode, setFastDemoMode] = useState(false);
  const [launching, setLaunching] = useState(false);

  useEffect(() => {
    const draft = loadDraft();
    if (draft) {
      setHasDraft(true);
      setShowDraftRestoredToast(true);
      methods.reset(migrateNotebookFormValues(draft.values));
      setStep(draft.step);
      setExpandedSteps([draft.step]);
      setFurthestStepIndex(draft.furthestStepIndex ?? 0);
    }

    const preselect = searchParams.get("projectId");
    if (!preselect) {
      return;
    }
    methods.setValue("projectId", preselect, { shouldValidate: true });
    const ctx = resolveProjectContext(preselect);
    methods.setValue("regionId", ctx.regionId, { shouldValidate: true });
  }, [loadDraft, methods, searchParams]);

  const stepIndex = NOTEBOOK_WIZARD_STEPS.indexOf(step);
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
      onFieldAnchor: anchorNotebookWizardField,
    });

  const steps = useMemo(
    () => buildNotebookWizardSteps((id) => t(`steps.${stepLabelKey[id]}`)),
    [t],
  );

  const persistDraft = useCallback(
    (targetStep: NotebookWizardStepId, furthest: number) => {
      saveDraft({
        values: methods.getValues(),
        step: targetStep,
        furthestStepIndex: furthest,
      });
      setHasDraft(true);
    },
    [methods, saveDraft],
  );

  const navigateToStep = useCallback(
    (target: NotebookWizardStepId) => {
      setSubmitError(null);
      goToStep(target);
    },
    [goToStep],
  );

  const onEditFromReview = useCallback(
    (target: NotebookWizardStepId, fieldAnchorId?: string) => {
      pendingFieldScrollRef.current = fieldAnchorId ?? null;
      navigateToStep(target);
    },
    [navigateToStep],
  );

  const skipDraftAutoSaveRef = useRef(true);
  useEffect(() => {
    if (skipDraftAutoSaveRef.current) {
      skipDraftAutoSaveRef.current = false;
      return;
    }
    queueMicrotask(() => {
      saveDraft({
        values: methods.getValues(),
        step,
        furthestStepIndex,
      });
      setHasDraft(true);
    });
  }, [furthestStepIndex, methods, saveDraft, step]);

  const validateCurrent = useCallback(async () => {
    const fields = notebookStepFieldMap[step];
    const zodOk = await methods.trigger(fields);
    if (!zodOk) {
      return false;
    }
    if (step === "basic") {
      const project = resolveProjectContext(methods.getValues("projectId"));
      methods.setValue("regionId", project.regionId, { shouldValidate: true });
    }
    if (step === "environment") {
      const envOk = validateEnvironmentStep(methods.getValues());
      if (!envOk.ok) {
        setSubmitError(t("errors.envVars"));
        return false;
      }
    }
    if (step === "compute" || step === "review") {
      const values = methods.getValues();
      const computeOk = validateComputeCompatibility(values);
      if (!computeOk.ok) {
        setSubmitError(t("errors.compatibility"));
        return false;
      }
    }
    if (step === "storage" || step === "review") {
      const storageOk = validateStorageCompatibility(methods.getValues());
      if (!storageOk.ok) {
        setSubmitError(t("errors.storage"));
        return false;
      }
    }
    setSubmitError(null);
    return true;
  }, [methods, step, t]);

  const goNext = useCallback(async () => {
    if (!(await validateCurrent())) {
      return;
    }
    const currentIndex = stepIndexRef.current;
    const next = NOTEBOOK_WIZARD_STEPS[currentIndex + 1];
    if (next) {
      const nextFurthest = Math.max(furthestStepIndex, currentIndex + 1);
      setFurthestStepIndex(nextFurthest);
      navigateToStep(next);
    }
  }, [furthestStepIndex, navigateToStep, validateCurrent]);

  const goBack = () => {
    const prev = NOTEBOOK_WIZARD_STEPS[stepIndex - 1];
    if (prev) {
      navigateToStep(prev);
    }
  };

  const onSaveDraft = () => {
    persistDraft(step, furthestStepIndex);
    setToastMessage(t("draftSavedToast"));
  };

  const onLaunch = async () => {
    if (!(await validateCurrent())) {
      return;
    }
    const terms = methods.getValues("termsAccepted");
    if (!terms) {
      methods.setError("termsAccepted", { message: t("review.termsRequired") });
      setTermsNoticeOpen(true);
      return;
    }
    setLaunchOpen(true);
  };

  const confirmLaunch = () => {
    if (launching) {
      return;
    }
    setLaunching(true);
    try {
      const record = createNotebook(methods.getValues(), {
        provisioningPace: fastDemoMode ? "fast" : "standard",
      });
      clearDraft();
      setHasDraft(false);
      setLaunchOpen(false);
      setFastDemoMode(false);
      router.push(`/ai-models/notebooks/${record.id}/provisioning`);
    } catch {
      setSubmitError(t("errors.launch"));
      setLaunching(false);
    }
  };

  const onStepHeaderClick = (target: NotebookWizardStepId) => {
    const targetIndex = NOTEBOOK_WIZARD_STEPS.indexOf(target);
    if (!expandedSteps.includes(target) && targetIndex > furthestStepIndex) {
      return;
    }
    toggleStepExpanded(target);
  };

  const stepContent = useMemo(
    () => ({
      basic: <NotebookBasicInformationStep />,
      environment: <NotebookEnvironmentStep />,
      compute: <NotebookComputeStep />,
      storage: <NotebookStorageAccessStep />,
      review: <NotebookReviewLaunchStep onEdit={onEditFromReview} />,
    }),
    [onEditFromReview],
  );

  const nextStep = NOTEBOOK_WIZARD_STEPS[stepIndex + 1];
  const nextStepLabel =
    nextStep != null
      ? t("nextStep", { step: t(`steps.${stepLabelKey[nextStep]}`) })
      : undefined;

  return (
    <FormProvider {...methods}>
      <div ref={wizardScrollPadRef} className="wizard-page-scrollpad pb-2">
        <DashboardPageHero
          breadcrumbLabel={t("breadcrumbLabel")}
          crumbs={[
            { label: t("crumbs.home"), href: "/" },
            { label: t("crumbs.notebooks"), href: "/ai-models/notebooks" },
            { label: t("crumbs.create") },
          ]}
          title={t("title")}
          subtitle={t("subtitle")}
          action={
            <WizardDraftHeroBadge
              hasDraft={hasDraft}
              draftLabel={t("draftBadge")}
              newLabel={t("newBadge")}
            />
          }
        />

        <div
          data-wizard-grid=""
          className="grid grid-cols-1 gap-4 xl:grid-cols-12 xl:items-start xl:gap-5"
        >
          <div className="min-w-0 xl:col-span-8">
            <NotebookCreationVerticalStepper
              steps={steps}
              activeStep={step}
              expandedSteps={expandedSteps}
              furthestStepIndex={furthestStepIndex}
              stepNavigating={stepNavigating}
              onStepClick={onStepHeaderClick}
              ariaLabel={t("stepperLabel")}
              stepContent={stepContent}
              requiredStepIds={["basic", "environment", "compute"]}
              submitError={submitError}
            />
          </div>
          <WizardSummaryAside>
            <NotebookCompactSummary
              control={methods.control}
              stepIndex={stepIndex}
              stepTotal={NOTEBOOK_WIZARD_STEPS.length}
              currentStepId={step}
              onContinue={() => void goNext()}
              onBack={goBack}
              onLaunch={() => void onLaunch()}
              nextStepLabel={nextStepLabel}
              onSaveDraft={onSaveDraft}
              onCancel={() => router.push("/ai-models/notebooks")}
            />
          </WizardSummaryAside>
        </div>

        <WizardPageMobileFooter
          outlineActionClass={appWizardFooterOutlineActionClass}
          primaryActionClass={appWizardFooterPrimaryActionClass}
          backLabel={t("back")}
          saveDraftLabel={t("saveAsDraft")}
          cancelLabel={t("cancel")}
          showBack={step !== "basic"}
          onBack={goBack}
          onSaveDraft={onSaveDraft}
          onCancel={() => router.push("/ai-models/notebooks")}
          showPrimary
          onPrimaryClick={
            step === "review" ? () => void onLaunch() : () => void goNext()
          }
          primaryLabel={
            step === "review" ? t("launch") : (nextStepLabel ?? t("continue"))
          }
          primaryMode={step === "review" ? "launch" : "continue"}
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
              <DialogTitle>{t("launchDialog.title")}</DialogTitle>
              <DialogDescription>
                {t("launchDialog.description")}
              </DialogDescription>
            </DialogHeader>
            <WizardLaunchPaceFooter
              switchId="notebook-launch-fast-demo-mode"
              fastDemoMode={fastDemoMode}
              onFastDemoModeChange={setFastDemoMode}
              launching={launching}
              onCancel={() => setLaunchOpen(false)}
              onConfirm={confirmLaunch}
              cancelLabel={t("launchDialog.backToReview")}
              confirmLabel={t("launchDialog.confirm")}
              cancelClassName={appBrandOutlineButtonClass}
              confirmClassName={appPrimaryButtonClass}
            />
          </DialogContent>
        </Dialog>
      </div>

      <FloatingToast
        open={Boolean(toastMessage || showDraftRestoredToast)}
        title={
          toastMessage ?? (showDraftRestoredToast ? t("draftRestored") : "")
        }
        dismissLabel={t("dismissToast")}
        onDismiss={() => {
          setToastMessage(null);
          setShowDraftRestoredToast(false);
        }}
      />
    </FormProvider>
  );
}
