"use client";

import { appWizardMetaBadgeProps } from "@/components/common/app-badge-classes";
import DashboardPageHero from "@/components/common/dashboard-page-hero";
import WizardDraftHeroBadge from "@/components/common/wizard-draft-hero-badge";
import FloatingToast from "@/components/common/floating-toast";
import LaunchTermsRequiredDialog from "@/components/common/launch-terms-required-dialog";
import WizardLaunchPaceFooter from "@/components/common/provisioning/wizard-launch-pace-footer";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/utils";
import {
  gpuButtonClassName,
  gpuBrandOutlineActionClass,
  gpuPrimaryActionClass,
  gpuWizardFooterOutlineActionClass,
  gpuWizardFooterPrimaryActionClass,
} from "../shared/gpu-button-classes";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "@/i18n/navigation";
import KeyValueRow from "@/components/common/key-value-row";
import { PlayIcon } from "@/icons";
import { FormProvider, useForm, useWatch } from "react-hook-form";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useMemo, useState, useRef } from "react";
import WizardPageMobileFooter from "@/components/common/wizard-page-mobile-footer";
import WizardSummaryAside from "@/components/common/wizard-summary-aside";
import GpuCompactSummary from "../shared/gpu-compact-summary";
import { useGpuDraft } from "../hooks/use-gpu-draft";
import { useGpuInstancesStore } from "../hooks/use-gpu-instances-store";
import {
  getDefaultFormValues,
  gpuInstanceFormSchema,
  stepFieldMap,
  type GpuInstanceFormSchema,
  type WizardStepId,
} from "../lib/schema";
import GpuCreationVerticalStepper from "./gpu-creation-vertical-stepper";
import { useWizardAccordionStepNavigation } from "@/hooks/use-wizard-accordion-step-navigation";
import { GpuWizardPresentationProvider } from "./gpu-wizard-presentation";
import { GpuWizardNavProvider } from "./gpu-wizard-nav";
import { validateStorageStep } from "../lib/storage-configuration";
import {
  deriveNetworkAccessMode,
  getConnectionMethod,
  getSecurityGroupsForNetwork,
  patchForNetworkAccessMode,
  resolvePublicIpMode,
  validateNetworkStep,
} from "../lib/network-configuration";
import { validateBasicStep } from "../lib/vm-configuration";
import { validateGpuStep } from "../lib/gpu-configuration";
import { validateEnvironmentStep } from "../lib/environment-configuration";
import { validateEndpointStep } from "../lib/endpoint-configuration";
import BasicInformationStep from "./steps/basic-information-step";
import GpuConfigurationStep from "./steps/gpu-configuration-step";
import EnvironmentStep from "./steps/environment-step";
import SystemStorageStep from "./steps/system-storage-step";
import NetworkAccessStep from "./steps/network-access-step";
import EndpointSslStep from "./steps/endpoint-ssl-step";
import ReviewLaunchStep from "./steps/review-launch-step";
import { isInstanceNameTaken } from "../lib/instance-name";
import { buildGpuReviewResult } from "../lib/review-configuration";
import { useClientBillingCurrency } from "@/components/main/billing/hooks/use-client-billing-currency";
import {
  formatDemoZeroUsd,
  SHOW_WIZARD_ESTIMATED_BILLING,
} from "@/lib/demo-pricing";
import { buildGpuPricingEstimate } from "../lib/pricing-line-items";
import { getOffering, getRegionLabel } from "../lib/compatibility";
import { getResolvedEnvironmentDisplay } from "../lib/environment-configuration";
import { STORAGE_TYPES } from "../mock/catalog";
import { reconcilePresentationNetworkForm } from "../lib/example-form-values";

const stepOrder: WizardStepId[] = [
  "basic",
  "gpu",
  "environment",
  "storage",
  "network",
  "endpoint",
  "review",
];

export default function GpuCreationWizard() {
  const t = useTranslations("gpuInstances.wizard");
  const tCommon = useTranslations("common");
  const tCommonWizard = useTranslations("common.wizard");
  const router = useRouter();
  const { addInstance, instances, securityGroups } = useGpuInstancesStore();
  const { defaultValues, loadDraft, saveDraft, clearDraft, hasDraft } =
    useGpuDraft();

  const [step, setStep] = useState<WizardStepId>("basic");
  const [expandedSteps, setExpandedSteps] = useState<WizardStepId[]>([
    "basic",
  ]);
  const [furthestStepIndex, setFurthestStepIndex] = useState(6);
  const [toast, setToast] = useState<{
    title: string;
    description?: string;
    tone?: "success" | "error";
  } | null>(null);
  const [showDraftRestoredToast, setShowDraftRestoredToast] = useState(false);
  const [launchOpen, setLaunchOpen] = useState(false);
  const [fastDemoMode, setFastDemoMode] = useState(false);
  const [termsNoticeOpen, setTermsNoticeOpen] = useState(false);
  const [discardOpen, setDiscardOpen] = useState(false);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [launching, setLaunching] = useState(false);
  const methods = useForm<GpuInstanceFormSchema>({
    resolver: zodResolver(gpuInstanceFormSchema),
    defaultValues,
    mode: "onTouched",
  });

  useEffect(() => {
    const draft = loadDraft();
    if (!draft) {
      return;
    }
    setShowDraftRestoredToast(true);
    if (draft.step && stepOrder.includes(draft.step)) {
      setStep(draft.step);
      setExpandedSteps([draft.step]);
    }
    setFurthestStepIndex(
      draft.furthestStepIndex != null ? draft.furthestStepIndex : 0,
    );
    methods.reset(draft.form);
  }, [loadDraft, methods]);

  const networkHealApplied = useRef(false);
  useEffect(() => {
    if (networkHealApplied.current) {
      return;
    }
    networkHealApplied.current = true;
    const values = methods.getValues();
    if (getConnectionMethod(values, securityGroups) !== "SSH_NOT_PERMITTED") {
      return;
    }
    if (deriveNetworkAccessMode(values) !== "PUBLIC_SSH") {
      return;
    }
    const healed = reconcilePresentationNetworkForm(values, defaultValues);
    if (getConnectionMethod(healed, securityGroups) === "SSH_NOT_PERMITTED") {
      return;
    }
    const keys: (keyof GpuInstanceFormSchema)[] = [
      "publicIpEnabled",
      "publicIpMode",
      "securityPreset",
      "securityGroupId",
      "trustedSourceCidr",
      "sshKeyId",
    ];
    for (const key of keys) {
      if (healed[key] !== values[key]) {
        methods.setValue(key, healed[key] as never, {
          shouldDirty: false,
          shouldValidate: true,
        });
      }
    }
  }, [defaultValues, methods, securityGroups]);

  const steps = useMemo(
    () =>
      stepOrder.map((id, index) => ({
        id,
        number: index + 1,
        label: t(`steps.${id}`),
      })),
    [t],
  );

  const stepIndex = stepOrder.indexOf(step);
  const watchedValues = useWatch({
    control: methods.control,
  }) as GpuInstanceFormSchema;
  const reviewResult = useMemo(
    () =>
      buildGpuReviewResult(watchedValues, securityGroups, {
        instanceNameTaken: isInstanceNameTaken(
          watchedValues.instanceName,
          instances.map((i) => i.form.instanceName),
          loadDraft()?.form.instanceName,
        ),
      }),
    [watchedValues, securityGroups, instances, loadDraft],
  );
  const launchBlocked = launching || !reviewResult.canLaunch;

  const focusFirstStepError = useCallback(
    (fields: readonly (keyof GpuInstanceFormSchema)[]) => {
      const fieldErrors = methods.formState.errors;
      for (const name of fields) {
        if (fieldErrors[name]) {
          methods.setFocus(name);
          return;
        }
      }
    },
    [methods],
  );

  const validateCurrentStep = useCallback(async () => {
    const fields = [...stepFieldMap[step]] as (keyof GpuInstanceFormSchema)[];
    const ok = await methods.trigger(fields);
    if (!ok) {
      focusFirstStepError(fields);
      return false;
    }
    const values = methods.getValues();
    if (step === "basic") {
      const basicIssues = validateBasicStep(values);
      if (basicIssues.length > 0) {
        for (const issue of basicIssues) {
          methods.setError(issue.field, { message: issue.message });
        }
        focusFirstStepError(basicIssues.map((i) => i.field));
        return false;
      }
      const name = methods.getValues("instanceName");
      const taken = isInstanceNameTaken(
        name,
        instances.map((i) => i.form.instanceName),
        loadDraft()?.form.instanceName,
      );
      if (taken) {
        methods.setError("instanceName", {
          message: t("basic.errors.duplicateName"),
        });
        methods.setFocus("instanceName");
        return false;
      }
    }
    if (step === "gpu") {
      const gpuIssues = validateGpuStep(values);
      if (gpuIssues.length > 0) {
        for (const issue of gpuIssues) {
          methods.setError(issue.field, { message: issue.message });
        }
        focusFirstStepError(gpuIssues.map((i) => i.field));
        return false;
      }
    }
    if (step === "environment") {
      const envIssues = validateEnvironmentStep(values);
      if (envIssues.length > 0) {
        for (const issue of envIssues) {
          methods.setError(issue.field, { message: issue.message });
        }
        focusFirstStepError(envIssues.map((i) => i.field));
        return false;
      }
    }
    if (step === "endpoint") {
      const endpointIssues = validateEndpointStep(values);
      if (values.endpointEnabled && endpointIssues.length > 0) {
        for (const issue of endpointIssues) {
          methods.setError(issue.field, { message: issue.message });
        }
        focusFirstStepError(endpointIssues.map((i) => i.field));
        return false;
      }
    }
    if (step === "storage") {
      const storageIssues = validateStorageStep(values);
      if (storageIssues.length > 0) {
        for (const issue of storageIssues) {
          methods.setError(issue.field, { message: issue.message });
        }
        focusFirstStepError(
          storageIssues.map((i) =>
            i.field === "additionalVolumes" ? "bootDiskSizeGb" : i.field,
          ),
        );
        return false;
      }
    }
    if (step === "network") {
      const networkIssues = validateNetworkStep(values, securityGroups);
      if (networkIssues.length > 0) {
        for (const issue of networkIssues) {
          methods.setError(issue.field, { message: issue.message });
        }
        focusFirstStepError(networkIssues.map((i) => i.field));
        return false;
      }
    }
    if (step === "review") {
      const review = buildGpuReviewResult(values, securityGroups, {
        instanceNameTaken: isInstanceNameTaken(
          values.instanceName,
          instances.map((i) => i.form.instanceName),
          loadDraft()?.form.instanceName,
        ),
      });
      if (!review.canLaunch) {
        const first = review.issues.find((i) => i.severity === "ERROR");
        if (first?.field) {
          methods.setError(first.field, { message: first.message });
        }
        setToast({
          title: t("review.launchBlockedTitle"),
          description: first?.message ?? t("review.launchBlockedBody"),
          tone: "error",
        });
        return false;
      }
      if (!values.termsAccepted) {
        methods.setError("termsAccepted", {
          message: t("review.termsRequired"),
        });
        return false;
      }
    }
    return true;
  }, [
    focusFirstStepError,
    instances,
    loadDraft,
    methods,
    securityGroups,
    step,
    t,
  ]);

  const stepRef = useRef(step);
  stepRef.current = step;
  const stepIndexRef = useRef(stepIndex);
  stepIndexRef.current = stepIndex;
  const { wizardScrollPadRef, stepNavigating, goToStep, toggleStepExpanded } =
    useWizardAccordionStepNavigation({
      step,
      expandedSteps,
      setStep,
      setExpandedSteps,
    });

  const [networkSecurityHint, setNetworkSecurityHint] = useState(false);
  const clearNetworkSecurityHint = useCallback(() => {
    setNetworkSecurityHint(false);
  }, []);

  const requestSshSecurityFix = useCallback(
    (options?: { preserveSecurityGroup?: boolean }) => {
      const current = methods.getValues();
      const eligible = current.vpcId
        ? getSecurityGroupsForNetwork(
            current.organizationId,
            current.vpcId,
            securityGroups,
          )
        : securityGroups;
      const patch = patchForNetworkAccessMode("PRIVATE", eligible, current);
      if (options?.preserveSecurityGroup) {
        delete patch.securityGroupId;
      }
      for (const [key, value] of Object.entries(patch)) {
        methods.setValue(key as keyof GpuInstanceFormSchema, value as never, {
          shouldDirty: true,
          shouldValidate: true,
        });
      }
      methods.setValue("privateIpMode", "AUTO", { shouldDirty: true });
      setNetworkSecurityHint(true);
      goToStep("network");
    },
    [goToStep, methods, securityGroups],
  );

  const goNext = useCallback(async () => {
    const valid = await validateCurrentStep();
    if (!valid) {
      return;
    }
    const currentIndex = stepIndexRef.current;
    const next = stepOrder[currentIndex + 1];
    if (next) {
      setFurthestStepIndex((v) => Math.max(v, currentIndex + 1));
      goToStep(next);
    }
  }, [goToStep, validateCurrentStep]);

  const goBack = () => {
    const prev = stepOrder[stepIndex - 1];
    if (prev) {
      goToStep(prev);
    }
  };

  const onSaveDraft = () => {
    saveDraft({
      form: methods.getValues(),
      step,
      furthestStepIndex,
    });
    setToast({ title: t("draftSavedToast") });
  };

  const onLaunch = async () => {
    if (!methods.getValues().termsAccepted) {
      methods.setError("termsAccepted", { message: t("review.termsRequired") });
      setTermsNoticeOpen(true);
      return;
    }
    const valid = await validateCurrentStep();
    if (!valid) {
      return;
    }
    setLaunchOpen(true);
  };

  const confirmLaunch = async () => {
    if (launching) {
      return;
    }
    const values = methods.getValues();
    const review = buildGpuReviewResult(values, securityGroups, {
      instanceNameTaken: isInstanceNameTaken(
        values.instanceName,
        instances.map((i) => i.form.instanceName),
        loadDraft()?.form.instanceName,
      ),
    });
    if (!review.canLaunch || !values.termsAccepted) {
      setLaunchOpen(false);
      return;
    }
    setLaunching(true);
    const record = addInstance(values, {
      provisioningPace: fastDemoMode ? "fast" : "standard",
    });
    clearDraft();
    setLaunchOpen(false);
    setLaunching(false);
    router.push(`/infrastructure/gpu-instances/${record.id}/provisioning`);
  };

  const stepContent = useMemo(
    () => ({
      basic: <BasicInformationStep />,
      gpu: <GpuConfigurationStep />,
      environment: <EnvironmentStep />,
      storage: <SystemStorageStep />,
      network: <NetworkAccessStep />,
      endpoint: <EndpointSslStep onSkipContinue={goNext} />,
      review: <ReviewLaunchStep onEditStep={goToStep} />,
    }),
    [goNext, goToStep],
  );

  const nextStep = stepOrder[stepIndex + 1];
  const nextStepLabel =
    nextStep != null
      ? t("nextStep", { step: t(`steps.${nextStep}`) })
      : undefined;

  const mobilePricing = useMemo(
    () => buildGpuPricingEstimate(watchedValues),
    [watchedValues],
  );
  const mobileHourlyChip =
    SHOW_WIZARD_ESTIMATED_BILLING &&
    mobilePricing.estimatedHourlyTotal != null &&
    step !== "review"
      ? new Intl.NumberFormat("en", {
          style: "currency",
          currency: mobilePricing.currency,
          minimumFractionDigits: 2,
        }).format(mobilePricing.estimatedHourlyTotal)
      : null;

  const onStepHeaderClick = (target: WizardStepId) => {
    toggleStepExpanded(target);
  };

  return (
    <FormProvider {...methods}>
      <GpuWizardNavProvider
        goToStep={goToStep}
        networkSecurityHint={networkSecurityHint}
        requestSshSecurityFix={requestSshSecurityFix}
        clearNetworkSecurityHint={clearNetworkSecurityHint}
      >
        <GpuWizardPresentationProvider value="accordion">
          <div ref={wizardScrollPadRef} className="wizard-page-scrollpad pb-2">
            <DashboardPageHero
              breadcrumbLabel={t("breadcrumbLabel")}
              crumbs={[
                { label: t("crumbs.home"), href: "/" },
                {
                  label: t("crumbs.gpuInstances"),
                  href: "/infrastructure/gpu-instances",
                },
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
                <GpuCreationVerticalStepper
                  steps={steps}
                  activeStep={step}
                  expandedSteps={expandedSteps}
                  furthestStepIndex={furthestStepIndex}
                  stepNavigating={stepNavigating}
                  onStepClick={onStepHeaderClick}
                  ariaLabel={t("stepperLabel")}
                  stepContent={stepContent}
                  requiredStepIds={[
                    "basic",
                    "gpu",
                    "environment",
                    "storage",
                    "network",
                  ]}
                />
              </div>
              <WizardSummaryAside>
                <GpuCompactSummary
                  control={methods.control}
                  stepIndex={stepIndex}
                  stepTotal={stepOrder.length}
                  currentStepId={step}
                  onContinue={goNext}
                  onBack={goBack}
                  onLaunch={onLaunch}
                  continueDisabled={
                    step === "review" ? launchBlocked : launching
                  }
                  nextStepLabel={nextStepLabel}
                  onSaveDraft={onSaveDraft}
                  onCancel={() => {
                    if (methods.formState.isDirty || hasDraft) {
                      setCancelOpen(true);
                      return;
                    }
                    router.push("/infrastructure/gpu-instances");
                  }}
                />
              </WizardSummaryAside>
            </div>

            <WizardPageMobileFooter
              outlineActionClass={gpuWizardFooterOutlineActionClass}
              primaryActionClass={gpuWizardFooterPrimaryActionClass}
              backLabel={t("back")}
              saveDraftLabel={t("saveAsDraft")}
              cancelLabel={t("cancel")}
              showBack={step !== "basic"}
              onBack={goBack}
              onSaveDraft={onSaveDraft}
              onCancel={() => {
                if (methods.formState.isDirty || hasDraft) {
                  setCancelOpen(true);
                  return;
                }
                router.push("/infrastructure/gpu-instances");
              }}
              showPrimary
              onPrimaryClick={step === "review" ? onLaunch : goNext}
              primaryDisabled={step === "review" ? launchBlocked : false}
              primaryLabel={
                step === "review"
                  ? t("launch")
                  : (nextStepLabel ?? t("continue"))
              }
              primaryMode={step === "review" ? "launch" : "continue"}
              trailingAside={
                mobileHourlyChip ? (
                  <Badge {...appWizardMetaBadgeProps} className="font-semibold">
                    {t("compactSummary.estimatedHourlyChip", {
                      amount: mobileHourlyChip,
                    })}
                  </Badge>
                ) : undefined
              }
              extraOutlineActions={
                hasDraft ? (
                  <Button
                    type="button"
                    variant="ghost"
                    className={gpuButtonClassName({ variant: "ghost" })}
                    onClick={() => setDiscardOpen(true)}
                  >
                    {t("discardDraft")}
                  </Button>
                ) : undefined
              }
            />
          </div>
        </GpuWizardPresentationProvider>
      </GpuWizardNavProvider>

      <LaunchTermsRequiredDialog
        open={termsNoticeOpen}
        onOpenChange={setTermsNoticeOpen}
        title={tCommonWizard("termsDialogTitle")}
        description={tCommonWizard("termsDialogBody")}
        ackLabel={tCommonWizard("termsDialogAck")}
      />

      <LaunchConfirmDialog
        open={launchOpen}
        onOpenChange={(next) => {
          setLaunchOpen(next);
          if (!next) {
            setFastDemoMode(false);
          }
        }}
        values={watchedValues}
        launching={launching}
        fastDemoMode={fastDemoMode}
        onFastDemoModeChange={setFastDemoMode}
        onConfirm={confirmLaunch}
        t={t}
      />

      <Dialog open={cancelOpen} onOpenChange={setCancelOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("cancelDialog.title")}</DialogTitle>
            <DialogDescription>{t("cancelDialog.body")}</DialogDescription>
          </DialogHeader>
          <DialogFooter className="flex flex-col gap-2 sm:flex-row sm:justify-end">
            <Button
              type="button"
              className={gpuBrandOutlineActionClass}
              onClick={() => setCancelOpen(false)}
            >
              {t("cancelDialog.keepEditing")}
            </Button>
            <Button
              type="button"
              className={gpuBrandOutlineActionClass}
              onClick={() => {
                onSaveDraft();
                setCancelOpen(false);
                router.push("/infrastructure/gpu-instances");
              }}
            >
              {t("cancelDialog.saveDraft")}
            </Button>
            <Button
              type="button"
              variant="destructive"
              className={gpuButtonClassName({ variant: "destructive" })}
              onClick={() => {
                clearDraft();
                setCancelOpen(false);
                router.push("/infrastructure/gpu-instances");
              }}
            >
              {t("cancelDialog.discard")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={discardOpen} onOpenChange={setDiscardOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("discardDialog.title")}</DialogTitle>
            <DialogDescription>{t("discardDialog.body")}</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              className={gpuBrandOutlineActionClass}
              onClick={() => setDiscardOpen(false)}
            >
              {t("discardDialog.cancel")}
            </Button>
            <Button
              type="button"
              variant="destructive"
              className={gpuButtonClassName({ variant: "destructive" })}
              onClick={() => {
                clearDraft();
                methods.reset(getDefaultFormValues());
                setDiscardOpen(false);
                setToast({ title: t("draftDiscarded") });
              }}
            >
              {t("discardDialog.confirm")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <FloatingToast
        open={toast != null || showDraftRestoredToast}
        title={
          toast?.title ?? (showDraftRestoredToast ? t("draftRestored") : "")
        }
        description={toast?.description}
        tone={toast?.tone ?? "success"}
        dismissLabel={tCommon("close")}
        onDismiss={() => {
          setToast(null);
          setShowDraftRestoredToast(false);
        }}
      />
    </FormProvider>
  );
}

function LaunchConfirmDialog({
  open,
  onOpenChange,
  values,
  launching,
  fastDemoMode,
  onFastDemoModeChange,
  onConfirm,
  t,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  values: GpuInstanceFormSchema;
  launching: boolean;
  fastDemoMode: boolean;
  onFastDemoModeChange: (checked: boolean) => void;
  onConfirm: () => void;
  t: ReturnType<typeof useTranslations<"gpuInstances.wizard">>;
}) {
  const offering = getOffering(values.gpuOfferingId);
  const { entry: envEntry } = getResolvedEnvironmentDisplay(values);
  const bootType = STORAGE_TYPES.find(
    (s) => s.id === values.bootDiskTypeId,
  )?.label;
  const displayCurrency = useClientBillingCurrency();
  const pricing = buildGpuPricingEstimate(values);
  const publicMode = resolvePublicIpMode(values);
  const monthly =
    pricing.estimatedMonthlyTotal != null
      ? formatDemoZeroUsd(displayCurrency)
      : t("review.priceUnknown");

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="gap-0 overflow-hidden p-0 sm:max-w-xl">
        <div className="max-h-[min(70dvh,28rem)] overflow-y-auto px-6 pt-6">
          <DialogHeader>
            <DialogTitle>{t("launchDialog.title")}</DialogTitle>
            <DialogDescription>{t("launchDialog.description")}</DialogDescription>
          </DialogHeader>
          <dl className="mt-4 space-y-2 text-sm">
          <KeyValueRow
            label={t("launchDialog.instanceName")}
            value={values.instanceName}
          />
          <KeyValueRow
            label={t("launchDialog.region")}
            value={getRegionLabel(values.regionId)}
          />
          <KeyValueRow
            label={t("launchDialog.gpu")}
            value={
              offering ? `${offering.name} · ${values.gpuQuantity} GPU` : "—"
            }
          />
          <KeyValueRow
            label={t("launchDialog.environment")}
            value={envEntry?.displayName ?? "—"}
          />
          <KeyValueRow
            label={t("launchDialog.bootDisk")}
            value={`${values.bootDiskSizeGb} GB · ${bootType ?? ""}`}
          />
          {SHOW_WIZARD_ESTIMATED_BILLING ? (
            <KeyValueRow label={t("launchDialog.billing")} value={monthly} />
          ) : null}
          <KeyValueRow
            label={t("launchDialog.network")}
            value={
              publicMode === "NONE"
                ? t("launchDialog.privateOnly")
                : t("launchDialog.publicEnabled")
            }
          />
          <KeyValueRow
            label={t("launchDialog.endpoint")}
            value={
              values.endpointEnabled
                ? values.endpointHostname || t("launchDialog.endpointEnabled")
                : t("launchDialog.endpointDisabled")
            }
          />
          </dl>
          <p className="mt-3 pb-2 text-muted-foreground-xs">
            {t("launchDialog.warning")}
          </p>
        </div>
        <WizardLaunchPaceFooter
          flushFooter
          switchId="gpu-launch-fast-demo-mode"
          fastDemoMode={fastDemoMode}
          onFastDemoModeChange={onFastDemoModeChange}
          launching={launching}
          onCancel={() => onOpenChange(false)}
          onConfirm={onConfirm}
          cancelLabel={t("launchDialog.backToReview")}
          confirmLabel={
            <>
              <PlayIcon className="size-4 shrink-0" />
              {t("launchDialog.confirm")}
            </>
          }
          cancelClassName={gpuBrandOutlineActionClass}
          confirmClassName={gpuPrimaryActionClass}
        />
      </DialogContent>
    </Dialog>
  );
}
