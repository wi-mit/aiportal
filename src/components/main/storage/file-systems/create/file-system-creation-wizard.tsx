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
import FileSystemVerticalStepper from "./file-system-vertical-stepper";
import { useWizardAccordionStepNavigation } from "@/hooks/use-wizard-accordion-step-navigation";
import { useRouter } from "@/i18n/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useMemo, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { listComputeCompartments } from "@/components/main/compute/lib/compartments";
import { DEMO_COMPARTMENT_ID } from "@/lib/demo-tenancy";
import { useFileSystemStore } from "../hooks/use-file-system-store";
import {
  FILE_SYSTEM_WIZARD_STEPS,
  fileSystemCreateFormSchema,
  suggestExportPathFromName,
  type FileSystemCreateFormValues,
  type FileSystemWizardStepId,
} from "../lib/schema";
import { buildExampleFileSystemFormValues } from "../lib/example-file-system-form-values";
import { isExportPathValid } from "../lib/validate-export-path";
import {
  FILE_SYSTEM_STORAGE_KEYS,
  readJsonStorage,
  writeJsonStorage,
} from "../lib/persistence";
import FileSystemInfoStep from "./steps/info-step";
import FileSystemExportStep from "./steps/export-step";
import FileSystemMountTargetStep from "./steps/mount-target-step";
import FileSystemReviewStep from "./steps/review-step";
import FileSystemCreateSummary from "./file-system-create-summary";
import LaunchTermsRequiredDialog from "@/components/common/launch-terms-required-dialog";
import WizardLaunchPaceFooter from "@/components/common/provisioning/wizard-launch-pace-footer";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import KeyValueRow from "@/components/common/key-value-row";
import { PlayIcon } from "@/icons";
import { getCompartmentLabel } from "@/components/main/compute/lib/compartments";

const stepOrder = [...FILE_SYSTEM_WIZARD_STEPS];

type FileSystemDraft = {
  form: FileSystemCreateFormValues;
  step: FileSystemWizardStepId;
  furthestStepIndex?: number;
};

export default function FileSystemCreationWizard() {
  const t = useTranslations("fileSystems.wizard");
  const tCommon = useTranslations("common");
  const tCommonWizard = useTranslations("common.wizard");
  const router = useRouter();
  const { createFileSystem, mountTargets } = useFileSystemStore();
  const defaultCompartment = listComputeCompartments()[0]?.id ?? DEMO_COMPARTMENT_ID;

  const methods = useForm({
    resolver: zodResolver(fileSystemCreateFormSchema),
    defaultValues: buildExampleFileSystemFormValues(defaultCompartment),
    mode: "onTouched",
  });

  const [step, setStep] = useState<FileSystemWizardStepId>("information");
  const [expandedSteps, setExpandedSteps] = useState<FileSystemWizardStepId[]>(["information"]);
  const [furthestStepIndex, setFurthestStepIndex] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [stepError, setStepError] = useState<string | null>(null);
  const [exportPathTouched, setExportPathTouched] = useState(false);
  const [hasDraft, setHasDraft] = useState(false);
  const [launchOpen, setLaunchOpen] = useState(false);
  const [fastDemoMode, setFastDemoMode] = useState(false);
  const [termsNoticeOpen, setTermsNoticeOpen] = useState(false);

  const stepIndex = stepOrder.indexOf(step);

  useEffect(() => {
    const draft = readJsonStorage<FileSystemDraft | null>(
      FILE_SYSTEM_STORAGE_KEYS.draft,
      null,
    );
    if (draft?.form) {
      setHasDraft(true);
      methods.reset({
        ...buildExampleFileSystemFormValues(defaultCompartment),
        ...draft.form,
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
    useWizardAccordionStepNavigation<FileSystemWizardStepId>({
      step,
      expandedSteps,
      setStep,
      setExpandedSteps,
    });

  const onStepHeaderClick = useCallback(
    (target: FileSystemWizardStepId) => {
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
    (target: FileSystemWizardStepId) => {
      goToStep(target);
    },
    [goToStep],
  );

  const validateStep = useCallback(() => {
    const v = methods.getValues();
    if (step === "information") {
      if (!v.name.trim()) {
        setStepError(t("errors.nameRequired"));
        return false;
      }
      if (!exportPathTouched) {
        methods.setValue("exportPath", suggestExportPathFromName(v.name), {
          shouldDirty: false,
        });
      }
    }
    if (step === "export") {
      if (!isExportPathValid(v.exportPath)) {
        setStepError(t("errors.exportPath"));
        return false;
      }
    }
    if (step === "mount_target") {
      if (v.mountTargetMode === "existing" && !v.existingMountTargetId) {
        setStepError(t("errors.mountTarget"));
        return false;
      }
      if (v.mountTargetMode === "new") {
        if (!v.newMountTargetName?.trim() || !v.vcnId || !v.subnetId) {
          setStepError(t("errors.mountTargetNetwork"));
          return false;
        }
      }
    }
    setStepError(null);
    return true;
  }, [exportPathTouched, methods, step, t]);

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
    writeJsonStorage(FILE_SYSTEM_STORAGE_KEYS.draft, {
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
    const record = createFileSystem(methods.getValues(), {
      provisioningPace: fastDemoMode ? "fast" : "standard",
    });
    writeJsonStorage(FILE_SYSTEM_STORAGE_KEYS.draft, null);
    setLaunchOpen(false);
    setSubmitting(false);
    setFastDemoMode(false);
    router.push(`/storage/file-systems/${record.id}/provisioning`);
  };

  const stepContent = useMemo(
    () => ({
      information: (
        <FileSystemInfoStep onExportPathManual={() => setExportPathTouched(true)} />
      ),
      export: <FileSystemExportStep />,
      mount_target: (
        <FileSystemMountTargetStep
          mountTargets={mountTargets.filter((m) => m.lifecycleStatus === "ACTIVE")}
        />
      ),
      review: <FileSystemReviewStep onEdit={onEditFromReview} />,
    }),
    [mountTargets, onEditFromReview],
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
            { label: t("storageCrumb"), href: "/storage/file-systems" },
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
            <FileSystemVerticalStepper
              steps={steps}
              activeStep={step}
              expandedSteps={expandedSteps}
              furthestStepIndex={furthestStepIndex}
              stepNavigating={stepNavigating}
              onStepClick={onStepHeaderClick}
              ariaLabel={t("stepperLabel")}
              stepContent={stepContent}
              requiredStepIds={["information", "export", "mount_target"]}
              submitError={stepError}
            />
          </div>
          <WizardSummaryAside>
            <FileSystemCreateSummary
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
              onCancel={() => router.push("/storage/file-systems")}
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
          showBack={step !== "information"}
          onBack={onBack}
          onSaveDraft={onSaveDraft}
          onCancel={() => router.push("/storage/file-systems")}
          showPrimary
          onPrimaryClick={step === "review" ? onCreate : onNext}
          primaryDisabled={step === "review" && submitting}
          primaryLabel={step === "review" ? t("create") : (nextStepLabel ?? t("continue"))}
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
              <KeyValueRow label={t("fileSystemName")} value={methods.getValues().name} />
              <KeyValueRow
                label={t("compartment")}
                value={getCompartmentLabel(methods.getValues().compartmentId)}
              />
              <KeyValueRow label={t("exportPath")} value={methods.getValues().exportPath} />
              <KeyValueRow
                label={t("mountTargetMode")}
                value={
                  methods.getValues().mountTargetMode === "existing"
                    ? t("existingMountTarget")
                    : t("newMountTarget")
                }
              />
            </dl>
            <p className="mt-3 pb-2 text-muted-foreground-xs">{t("launchDialog.warning")}</p>
          </div>
          <WizardLaunchPaceFooter
            flushFooter
            switchId="file-system-launch-fast-demo-mode"
            fastDemoMode={fastDemoMode}
            onFastDemoModeChange={setFastDemoMode}
            launching={submitting}
            onCancel={() => setLaunchOpen(false)}
            onConfirm={confirmCreate}
            cancelLabel={t("launchDialog.backToReview")}
            confirmLabel={
              <>
                <PlayIcon className="size-4 shrink-0" />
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