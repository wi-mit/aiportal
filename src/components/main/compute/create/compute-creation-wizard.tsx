"use client";

import FloatingToast from "@/components/common/floating-toast";
import DashboardPageHero from "@/components/common/dashboard-page-hero";
import WizardDraftHeroBadge from "@/components/common/wizard-draft-hero-badge";
import WizardSummaryAside from "@/components/common/wizard-summary-aside";
import WizardPageMobileFooter from "@/components/common/wizard-page-mobile-footer";
import {
  appWizardFooterOutlineActionClass,
  appWizardFooterPrimaryActionClass,
} from "@/components/common/app-button-classes";
import { useWizardAccordionStepNavigation } from "@/hooks/use-wizard-accordion-step-navigation";
import { useRouter } from "@/i18n/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useMemo, useState } from "react";
import { FormProvider, useForm, useWatch } from "react-hook-form";
import { listComputeCompartments } from "../lib/compartments";
import { DEMO_COMPARTMENT_ID } from "@/lib/demo-tenancy";
import {
  buildDefaultComputeFormValues,
  COMPUTE_WIZARD_STEPS,
  computeInstanceFormSchema,
  type ComputeInstanceFormValues,
  type ComputeWizardStepId,
} from "../lib/schema";
import { normalizeComputeFormValues } from "../lib/normalize-compute-form";
import { useNetworkStore } from "@/components/main/infrastructure/network/hooks/use-network-store";
import { resolveComputeNetworkForSubmit } from "../lib/resolve-compute-network";
import { validateComputeStep } from "../lib/validate-wizard";
import { useComputeStore } from "../hooks/use-compute-store";
import {
  COMPUTE_STORAGE_KEYS,
  readJsonStorage,
  writeJsonStorage,
} from "../lib/storage";
import ComputeCompactSummary from "../shared/compute-compact-summary";
import ComputeVerticalStepper from "./compute-vertical-stepper";
import ComputeBasicStep from "./steps/basic-step";
import ComputeShapeStep from "./steps/shape-step";
import ComputeNetworkingStep from "./steps/networking-step";
import ComputeStorageStep from "./steps/storage-step";
import ComputeReviewStep from "./steps/review-step";
import ComputeLaunchConfirmDialog from "./compute-launch-confirm-dialog";
import LaunchTermsRequiredDialog from "@/components/common/launch-terms-required-dialog";

const stepOrder = [...COMPUTE_WIZARD_STEPS];

const stepLabelKey: Record<ComputeWizardStepId, string> = {
  basic: "basic",
  shape: "shape",
  networking: "networking",
  storage: "storage",
  review: "review",
};

type ComputeDraft = {
  form: ComputeInstanceFormValues;
  step: ComputeWizardStepId;
  furthestStepIndex?: number;
};

export default function ComputeCreationWizard({
  initialValues,
}: {
  initialValues?: Partial<ReturnType<typeof buildDefaultComputeFormValues>>;
}) {
  const t = useTranslations("compute.wizard");
  const tCommon = useTranslations("common");
  const tCommonWizard = useTranslations("common.wizard");
  const router = useRouter();
  const { createInstance, instances } = useComputeStore();
  const {
    createVcn,
    createSubnet,
    listRouteTablesForVcn,
    listSecurityListsForVcn,
  } = useNetworkStore();
  const defaultCompartment = listComputeCompartments()[0]?.id ?? DEMO_COMPARTMENT_ID;

  const methods = useForm({
    resolver: zodResolver(computeInstanceFormSchema),
    defaultValues: normalizeComputeFormValues({
      ...buildDefaultComputeFormValues(defaultCompartment),
      ...initialValues,
    }),
    mode: "onTouched",
  });

  const [step, setStep] = useState<ComputeWizardStepId>("basic");
  const [expandedSteps, setExpandedSteps] = useState<ComputeWizardStepId[]>(["basic"]);
  const [furthestStepIndex, setFurthestStepIndex] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [launchOpen, setLaunchOpen] = useState(false);
  const [fastDemoMode, setFastDemoMode] = useState(false);
  const [termsNoticeOpen, setTermsNoticeOpen] = useState(false);
  const [stepError, setStepError] = useState<string | null>(null);
  const [hasDraft, setHasDraft] = useState(false);

  const watchedValues = useWatch({ control: methods.control }) as ComputeInstanceFormValues;

  const stepIndex = stepOrder.indexOf(step);

  useEffect(() => {
    const draft = readJsonStorage<ComputeDraft | null>(COMPUTE_STORAGE_KEYS.draft, null);
    if (draft?.form && !initialValues) {
      setHasDraft(true);
      methods.reset(
        normalizeComputeFormValues({
          ...buildDefaultComputeFormValues(defaultCompartment),
          ...draft.form,
        }),
      );
      if (draft.step) {
        setStep(draft.step);
        setExpandedSteps([draft.step]);
      }
      if (typeof draft.furthestStepIndex === "number") {
        setFurthestStepIndex(draft.furthestStepIndex);
      }
    }
  }, [defaultCompartment, initialValues, methods]);

  useEffect(() => {
    if (initialValues?.instanceName !== undefined) {
      return;
    }
    const taken = new Set(instances.map((i) => i.form.instanceName));
    let candidate = methods.getValues("instanceName");
    if (!candidate.startsWith("gpu-compute-prod-")) {
      return;
    }
    let n = 1;
    while (taken.has(candidate)) {
      n += 1;
      candidate = `gpu-compute-prod-${String(n).padStart(2, "0")}`;
    }
    if (candidate !== methods.getValues("instanceName")) {
      methods.setValue("instanceName", candidate, { shouldDirty: false });
    }
  }, [initialValues?.instanceName, instances, methods]);

  const steps = useMemo(
    () =>
      stepOrder.map((id, index) => ({
        id,
        number: index + 1,
        label: t(`steps.${id}`),
      })),
    [t],
  );

  const {
    goToStep,
    toggleStepExpanded,
    wizardScrollPadRef,
    stepNavigating,
  } = useWizardAccordionStepNavigation({
    step,
    expandedSteps,
    setStep,
    setExpandedSteps,
  });

  const onStepHeaderClick = useCallback(
    (target: ComputeWizardStepId) => {
      const targetIndex = stepOrder.indexOf(target);
      if (targetIndex <= furthestStepIndex) {
        goToStep(target);
      } else {
        toggleStepExpanded(target);
      }
    },
    [furthestStepIndex, goToStep, toggleStepExpanded],
  );

  const onEditFromReview = useCallback(
    (target: ComputeWizardStepId) => {
      goToStep(target);
    },
    [goToStep],
  );

  const validateCurrent = useCallback(() => {
    const v = methods.getValues();
    const issues = validateComputeStep(step, v, {
      existingNames: [],
      instances,
    });
    const blocking = issues.find((i) => i.blocking);
    if (blocking) {
      setStepError(t(`errors.${blocking.message as "nameRequired"}`));
      return false;
    }
    setStepError(null);
    return true;
  }, [instances, methods, step, t]);

  const onNext = () => {
    if (!validateCurrent()) {
      return;
    }
    const nextIndex = Math.min(stepIndex + 1, stepOrder.length - 1);
    setFurthestStepIndex((prev) => Math.max(prev, nextIndex));
    goToStep(stepOrder[nextIndex]);
  };

  const onBack = () => {
    if (stepIndex > 0) {
      goToStep(stepOrder[stepIndex - 1]);
    }
  };

  const onSaveDraft = () => {
    writeJsonStorage(COMPUTE_STORAGE_KEYS.draft, {
      form: methods.getValues(),
      step,
      furthestStepIndex,
    });
    setHasDraft(true);
  };

  const onLaunch = async () => {
    if (!methods.getValues().termsAccepted) {
      methods.setError("termsAccepted", {
        message: t("review.termsRequired"),
      });
      setTermsNoticeOpen(true);
      return;
    }
    const v = methods.getValues();
    const issues = stepOrder.flatMap((s) =>
      validateComputeStep(s, v, { existingNames: [], instances }).filter((i) => i.blocking),
    );
    if (issues.length) {
      const first = issues[0]!;
      if (first.field === "termsAccepted") {
        methods.setError("termsAccepted", { message: t("review.termsRequired") });
        setTermsNoticeOpen(true);
        return;
      }
      setStepError(t(`errors.${first.message as "nameRequired"}`));
      return;
    }
    setLaunchOpen(true);
  };

  const confirmLaunch = async () => {
    if (submitting) {
      return;
    }
    const v = methods.getValues();
    const issues = stepOrder
      .slice(0, -1)
      .flatMap((s) =>
        validateComputeStep(s, v, { existingNames: [], instances }).filter(
          (i) => i.blocking,
        ),
      );
    if (issues.length || !v.termsAccepted) {
      setLaunchOpen(false);
      if (!v.termsAccepted) {
        setTermsNoticeOpen(true);
      }
      setStepError(t("errors.nameRequired"));
      return;
    }
    const resolved = resolveComputeNetworkForSubmit(v, {
      createVcn,
      createSubnet,
      listRouteTablesForVcn,
      listSecurityListsForVcn,
    });
    if (!resolved.ok) {
      const errorKey =
        resolved.code === "nameTaken" ? "vcnNameTaken" : resolved.code;
      setStepError(t(`errors.${errorKey as "vpcRequired"}`));
      setLaunchOpen(false);
      return;
    }
    setSubmitting(true);
    const record = createInstance(resolved.form, {
      provisioningPace: fastDemoMode ? "fast" : "standard",
    });
    writeJsonStorage(COMPUTE_STORAGE_KEYS.draft, null);
    setLaunchOpen(false);
    setSubmitting(false);
    setFastDemoMode(false);
    router.push(`/compute/instances/${record.id}/provisioning`);
  };

  const stepContent = useMemo(
    () => ({
      basic: <ComputeBasicStep />,
      shape: <ComputeShapeStep />,
      networking: <ComputeNetworkingStep />,
      storage: <ComputeStorageStep />,
      review: <ComputeReviewStep onEdit={onEditFromReview} />,
    }),
    [onEditFromReview],
  );

  const nextStep = stepOrder[stepIndex + 1];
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
            { label: tCommon("home"), href: "/" },
            { label: t("crumbs.instances"), href: "/compute/instances" },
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
            <ComputeVerticalStepper
              steps={steps}
              activeStep={step}
              expandedSteps={expandedSteps}
              furthestStepIndex={furthestStepIndex}
              stepNavigating={stepNavigating}
              onStepClick={onStepHeaderClick}
              ariaLabel={t("stepperLabel")}
              stepContent={stepContent}
              requiredStepIds={["basic", "shape", "networking"]}
              submitError={step === "review" ? null : stepError}
            />
          </div>
          <WizardSummaryAside>
            <ComputeCompactSummary
              control={methods.control}
              stepIndex={stepIndex}
              stepTotal={stepOrder.length}
              currentStepId={step}
              onContinue={onNext}
              onCreate={onLaunch}
              onBack={onBack}
              continueDisabled={submitting}
              nextStepLabel={nextStepLabel}
              onSaveDraft={onSaveDraft}
              onCancel={() => router.push("/compute/instances")}
              pauseMaxHeightUpdates={stepNavigating}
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
          onBack={onBack}
          onSaveDraft={onSaveDraft}
          onCancel={() => router.push("/compute/instances")}
          showPrimary
          onPrimaryClick={step === "review" ? onLaunch : onNext}
          primaryDisabled={step === "review" && submitting}
          primaryLabel={step === "review" ? t("createInstance") : (nextStepLabel ?? t("continue"))}
          primaryMode={step === "review" ? "launch" : "continue"}
        />
      </div>

      <LaunchTermsRequiredDialog
        open={termsNoticeOpen}
        onOpenChange={setTermsNoticeOpen}
        title={tCommonWizard("termsDialogTitle")}
        description={tCommonWizard("termsDialogBody")}
        ackLabel={tCommonWizard("termsDialogAck")}
      />

      <ComputeLaunchConfirmDialog
        open={launchOpen}
        onOpenChange={(next) => {
          setLaunchOpen(next);
          if (!next) {
            setFastDemoMode(false);
          }
        }}
        values={watchedValues ?? methods.getValues()}
        launching={submitting}
        fastDemoMode={fastDemoMode}
        onFastDemoModeChange={setFastDemoMode}
        onConfirm={confirmLaunch}
      />

      <FloatingToast
        open={Boolean(stepError)}
        title={stepError ?? ""}
        tone="error"
        dismissLabel={tCommon("close")}
        autoHideMs={6000}
        onDismiss={() => setStepError(null)}
      />
    </FormProvider>
  );
}