"use client";

import DashboardPageHero from "@/components/common/dashboard-page-hero";
import WizardDraftHeroBadge from "@/components/common/wizard-draft-hero-badge";
import WizardSummaryAside from "@/components/common/wizard-summary-aside";
import WizardPageMobileFooter from "@/components/common/wizard-page-mobile-footer";
import {
  appBrandOutlineButtonClass,
  appPrimaryButtonClass,
  appWizardFooterOutlineActionClass,
  appWizardFooterPrimaryActionClass,
} from "@/components/common/app-button-classes";
import LaunchTermsRequiredDialog from "@/components/common/launch-terms-required-dialog";
import KeyValueRow from "@/components/common/key-value-row";
import WizardLaunchPaceFooter from "@/components/common/provisioning/wizard-launch-pace-footer";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { getCompartmentLabel } from "@/components/main/compute/lib/compartments";
import { PlayIcon } from "@/icons";
import { useWizardAccordionStepNavigation } from "@/hooks/use-wizard-accordion-step-navigation";
import { useRouter } from "@/i18n/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useMemo, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { listComputeCompartments } from "@/components/main/compute/lib/compartments";
import {
  NETWORK_STORAGE_KEYS,
  readJsonStorage,
  writeJsonStorage,
} from "../lib/persistence";
import {
  VCN_WIZARD_STEPS,
  buildDefaultVcnCreateValues,
  coerceVcnCreateFormValues,
  vcnCreateFormSchema,
  type VcnCreateFormValues,
  type VcnWizardStepId,
} from "../lib/schema";
import {
  buildDemoDnsDomain,
  cidrOverlapsExisting,
  isValidIpv4Cidr,
  suggestDnsLabelFromName,
} from "../lib/validate-cidr";
import { flattenVcnsCidrBlocks } from "../lib/vcn-cidr";
import { useNetworkStore } from "../hooks/use-network-store";
import { DEMO_COMPARTMENT_ID } from "@/lib/demo-tenancy";
import VcnVerticalStepper from "./vcn-vertical-stepper";
import VcnCreateSummary from "./vcn-create-summary";
import VcnBasicStep from "./steps/basic-step";
import VcnCidrStep from "./steps/cidr-step";
import VcnDnsStep from "./steps/dns-step";
import VcnReviewStep from "./steps/review-step";

const stepOrder = [...VCN_WIZARD_STEPS];

type VcnDraft = {
  form: VcnCreateFormValues;
  step: VcnWizardStepId;
  furthestStepIndex?: number;
};

export default function VcnCreationWizard() {
  const t = useTranslations("network.wizard");
  const tList = useTranslations("network.listing");
  const tCommon = useTranslations("common");
  const tCommonWizard = useTranslations("common.wizard");
  const router = useRouter();
  const { createVcn, vcns } = useNetworkStore();
  const defaultCompartment = listComputeCompartments()[0]?.id ?? DEMO_COMPARTMENT_ID;

  const methods = useForm({
    resolver: zodResolver(vcnCreateFormSchema),
    defaultValues: buildDefaultVcnCreateValues(defaultCompartment),
    mode: "onTouched",
  });

  const [step, setStep] = useState<VcnWizardStepId>("basic");
  const [expandedSteps, setExpandedSteps] = useState<VcnWizardStepId[]>(["basic"]);
  const [furthestStepIndex, setFurthestStepIndex] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [stepError, setStepError] = useState<string | null>(null);
  const [hasDraft, setHasDraft] = useState(false);
  const [launchOpen, setLaunchOpen] = useState(false);
  const [termsNoticeOpen, setTermsNoticeOpen] = useState(false);
  const [fastDemoMode, setFastDemoMode] = useState(false);

  const stepIndex = stepOrder.indexOf(step);

  useEffect(() => {
    const draft = readJsonStorage<VcnDraft | null>(NETWORK_STORAGE_KEYS.draft, null);
    if (draft?.form) {
      setHasDraft(true);
      methods.reset({
        ...buildDefaultVcnCreateValues(defaultCompartment),
        ...coerceVcnCreateFormValues(draft.form as VcnCreateFormValues & { ipv4Cidr?: string }),
      });
      if (draft.step) {
        setStep(draft.step);
        setExpandedSteps([draft.step]);
      }
      if (typeof draft.furthestStepIndex === "number") {
        setFurthestStepIndex(draft.furthestStepIndex);
      }
    }
  }, [defaultCompartment, methods]);

  useEffect(() => {
    const draft = readJsonStorage<VcnDraft | null>(NETWORK_STORAGE_KEYS.draft, null);
    if (draft?.form) {
      return;
    }
    const compartmentId = methods.getValues("compartmentId");
    let candidate = methods.getValues("name");
    if (!candidate.startsWith("vcn-prod-")) {
      return;
    }
    const taken = new Set(
      vcns.filter((v) => v.compartmentId === compartmentId).map((v) => v.name),
    );
    let n = 1;
    while (taken.has(candidate)) {
      n += 1;
      candidate = `vcn-prod-${String(n).padStart(2, "0")}`;
    }
    if (candidate !== methods.getValues("name")) {
      methods.setValue("name", candidate, { shouldDirty: false });
    }
    const usedCidrs = new Set(flattenVcnsCidrBlocks(vcns));
    const blocks = methods.getValues("ipv4CidrBlocks") ?? [];
    const primary = blocks[0]?.trim() ?? "";
    if (primary && usedCidrs.has(primary)) {
      for (let i = 50; i < 70; i += 1) {
        const tryCidr = `10.${i}.0.0/16`;
        if (!usedCidrs.has(tryCidr)) {
          methods.setValue("ipv4CidrBlocks", [tryCidr, ...blocks.slice(1)], {
            shouldDirty: false,
          });
          break;
        }
      }
    }
  }, [methods, vcns]);

  const steps = useMemo(
    () =>
      stepOrder.map((id, index) => ({
        id,
        number: index + 1,
        label: t(`steps.${id}`),
      })),
    [t],
  );

  const { goToStep, toggleStepExpanded, wizardScrollPadRef, stepNavigating } =
    useWizardAccordionStepNavigation<VcnWizardStepId>({
      step,
      expandedSteps,
      setStep,
      setExpandedSteps,
    });

  const onStepHeaderClick = useCallback(
    (target: VcnWizardStepId) => {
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
    (target: VcnWizardStepId) => {
      goToStep(target);
    },
    [goToStep],
  );

  const validateStep = useCallback(() => {
    const v = methods.getValues();
    if (step === "basic") {
      if (!v.displayName.trim() || !v.name.trim() || !v.compartmentId) {
        setStepError(t("errors.basicIncomplete"));
        return false;
      }
      if (vcns.some((x) => x.name === v.name.trim() && x.compartmentId === v.compartmentId)) {
        setStepError(t("errors.nameTaken"));
        return false;
      }
    }
    if (step === "cidr") {
      const blocks = (v.ipv4CidrBlocks ?? []).map((b) => b.trim()).filter(Boolean);
      if (blocks.length === 0 || blocks.some((b) => !isValidIpv4Cidr(b))) {
        setStepError(t("errors.invalidCidr"));
        return false;
      }
      for (let i = 0; i < blocks.length; i += 1) {
        const others = blocks.filter((_, j) => j !== i);
        if (cidrOverlapsExisting(blocks[i], others)) {
          setStepError(t("errors.cidrOverlapInternal"));
          return false;
        }
      }
      if (blocks.some((block) => cidrOverlapsExisting(block, flattenVcnsCidrBlocks(vcns)))) {
        setStepError(t("errors.cidrOverlap"));
        return false;
      }
    }
    setStepError(null);
    return true;
  }, [methods, step, t, vcns]);

  const onNext = () => {
    if (!validateStep()) {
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
    writeJsonStorage(NETWORK_STORAGE_KEYS.draft, {
      form: methods.getValues(),
      step,
      furthestStepIndex,
    });
    setHasDraft(true);
  };

  const onCreate = () => {
    if (!validateStep()) {
      return;
    }
    if (!methods.getValues().termsAccepted) {
      methods.setError("termsAccepted", { message: t("review.termsRequired") });
      setTermsNoticeOpen(true);
      return;
    }
    setLaunchOpen(true);
  };

  const confirmCreate = () => {
    if (submitting) {
      return;
    }
    if (!methods.getValues().termsAccepted) {
      setLaunchOpen(false);
      setTermsNoticeOpen(true);
      return;
    }
    setSubmitting(true);
    const result = createVcn(methods.getValues(), {
      provisioningPace: fastDemoMode ? "fast" : "standard",
    });
    if (!result.ok) {
      setStepError(t(`errors.${result.error}`));
      setSubmitting(false);
      setLaunchOpen(false);
      return;
    }
    writeJsonStorage(NETWORK_STORAGE_KEYS.draft, null);
    setLaunchOpen(false);
    setSubmitting(false);
    setFastDemoMode(false);
    router.push(`/infrastructure/network/${result.record.id}/provisioning`);
  };

  const stepContent = useMemo(
    () => ({
      basic: <VcnBasicStep />,
      cidr: <VcnCidrStep />,
      dns: <VcnDnsStep />,
      review: <VcnReviewStep onEdit={onEditFromReview} />,
    }),
    [onEditFromReview],
  );

  const nextStep = stepOrder[stepIndex + 1];
  const nextStepLabel =
    nextStep != null ? t("nextStep", { step: t(`steps.${nextStep}`) }) : undefined;

  return (
    <FormProvider {...methods}>
      <div ref={wizardScrollPadRef} className="wizard-page-scrollpad pb-2">
        <DashboardPageHero
          breadcrumbLabel={t("breadcrumbLabel")}
          crumbs={[
            { label: tCommon("home"), href: "/" },
            { label: tList("title"), href: "/infrastructure/network" },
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
            <VcnVerticalStepper
              steps={steps}
              activeStep={step}
              expandedSteps={expandedSteps}
              furthestStepIndex={furthestStepIndex}
              stepNavigating={stepNavigating}
              onStepClick={onStepHeaderClick}
              ariaLabel={t("stepperLabel")}
              stepContent={stepContent}
              requiredStepIds={["basic", "cidr"]}
              submitError={stepError}
            />
          </div>
          <WizardSummaryAside>
            <VcnCreateSummary
              control={methods.control}
              stepIndex={stepIndex}
              stepTotal={stepOrder.length}
              currentStepId={step}
              onContinue={onNext}
              onCreate={onCreate}
              onBack={onBack}
              continueDisabled={submitting}
              nextStepLabel={nextStepLabel}
              onSaveDraft={onSaveDraft}
              onCancel={() => router.push("/infrastructure/network")}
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
          onCancel={() => router.push("/infrastructure/network")}
          showPrimary
          onPrimaryClick={step === "review" ? onCreate : onNext}
          primaryDisabled={step === "review" && submitting}
          primaryLabel={step === "review" ? t("createVcn") : (nextStepLabel ?? t("continue"))}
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

      <Dialog
        open={launchOpen}
        onOpenChange={(next) => {
          setLaunchOpen(next);
          if (!next) {
            setFastDemoMode(false);
          }
        }}
      >
        <DialogContent className="gap-0 overflow-hidden p-0 sm:max-w-xl">
          <div className="max-h-[min(70dvh,28rem)] overflow-y-auto px-6 pt-6">
            <DialogHeader>
              <DialogTitle>{t("launchDialog.title")}</DialogTitle>
              <DialogDescription>{t("launchDialog.description")}</DialogDescription>
            </DialogHeader>
            <dl className="mt-4 space-y-2 text-sm">
              <KeyValueRow
                label={t("review.displayName")}
                value={methods.getValues().displayName}
              />
              <KeyValueRow label={t("review.technicalName")} value={methods.getValues().name} />
              <KeyValueRow
                label={t("review.compartment")}
                value={getCompartmentLabel(methods.getValues().compartmentId)}
              />
              <KeyValueRow
                label={t("review.ipv4Cidr")}
                value={methods
                  .getValues()
                  .ipv4CidrBlocks.map((b) => b.trim())
                  .filter(Boolean)
                  .join(", ")}
              />
              <KeyValueRow
                label={t("review.dnsDomain")}
                value={
                  methods.getValues().dnsHostnamesEnabled
                    ? buildDemoDnsDomain(
                        methods.getValues().dnsLabel?.trim() ||
                          suggestDnsLabelFromName(
                            methods.getValues().displayName || methods.getValues().name,
                          ),
                        methods.getValues().regionId,
                      )
                    : "—"
                }
              />
            </dl>
            <p className="mt-3 pb-2 text-muted-foreground-xs">{t("launchDialog.warning")}</p>
          </div>
          <WizardLaunchPaceFooter
            flushFooter
            switchId="vcn-launch-fast-demo-mode"
            fastDemoMode={fastDemoMode}
            onFastDemoModeChange={setFastDemoMode}
            launching={submitting}
            onCancel={() => setLaunchOpen(false)}
            onConfirm={confirmCreate}
            cancelLabel={t("launchDialog.backToReview")}
            confirmLabel={
              <>
                <PlayIcon className="size-4 shrink-0" aria-hidden />
                {t("launchDialog.confirm")}
              </>
            }
            cancelClassName={appBrandOutlineButtonClass}
            confirmClassName={appPrimaryButtonClass}
          />
        </DialogContent>
      </Dialog>
    </FormProvider>
  );
}