"use client";

import { appWizardMetaBadgeProps } from "@/components/common/app-badge-classes";
import DashboardPageHero from "@/components/common/dashboard-page-hero";
import {
  appWizardFooterOutlineActionClass,
  appWizardFooterPrimaryActionClass,
} from "@/components/common/app-button-classes";
import WizardPageMobileFooter from "@/components/common/wizard-page-mobile-footer";
import { Badge } from "@/components/ui/badge";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { useCallback, useMemo, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { buildExampleWorkspaceFormValues } from "../lib/example-workspace-form-values";
import { recordToRows } from "../lib/metadata";
import {
  WORKSPACE_WIZARD_STEPS,
  projectFormSchema,
  workspaceStepFieldMap,
  type ProjectFormSubmitValues,
  type ProjectFormValues,
  type WorkspaceWizardStepId,
} from "../lib/schema";
import { validateTechnicalWorkspaceName } from "../lib/validation";
import type { NotebookProject } from "../mock/types";
import WizardSummaryAside from "@/components/common/wizard-summary-aside";
import WorkspaceCompactSummary from "../shared/workspace-compact-summary";
import WorkspaceCreationVerticalStepper from "./workspace-creation-vertical-stepper";
import { buildWorkspaceWizardSteps } from "./workspace-wizard-stepper";
import WorkspaceBasicStep from "./steps/workspace-basic-step";
import WorkspaceMetadataStep, {
  validateWorkspaceMetadataStep,
  workspaceFormToSubmitValues,
} from "./steps/workspace-metadata-step";

const stepLabelKey: Record<WorkspaceWizardStepId, string> = {
  basic: "basic",
  metadata: "metadata",
};

interface WorkspaceCreationWizardProps {
  mode: "create" | "edit";
  initial?: NotebookProject;
  editSubtitle?: string;
  submitting?: boolean;
  isWorkspaceNameTaken: (name: string, excludeId?: string) => boolean;
  onCancel: () => void;
  onComplete: (values: ProjectFormSubmitValues) => void;
}

export default function WorkspaceCreationWizard({
  mode,
  initial,
  editSubtitle,
  submitting,
  isWorkspaceNameTaken,
  onCancel,
  onComplete,
}: WorkspaceCreationWizardProps) {
  const t = useTranslations("aiModels.projects.wizard");
  const tForm = useTranslations("aiModels.projects.form");

  const methods = useForm<ProjectFormValues>({
    resolver: zodResolver(projectFormSchema),
    defaultValues:
      mode === "create"
        ? buildExampleWorkspaceFormValues()
        : {
            workspaceName: initial?.workspaceName ?? "",
            displayName: initial?.displayName ?? initial?.name ?? "",
            description: initial?.description ?? "",
            labelRows: recordToRows(initial?.labels),
            annotationRows: recordToRows(initial?.annotations),
          },
    mode: "onTouched",
  });

  const [step, setStep] = useState<WorkspaceWizardStepId>("basic");
  const [expandedStep, setExpandedStep] = useState<WorkspaceWizardStepId | null>("basic");
  const [furthestStepIndex, setFurthestStepIndex] = useState(
    mode === "edit" ? WORKSPACE_WIZARD_STEPS.length - 1 : 0,
  );
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [stepNavigating, setStepNavigating] = useState(false);
  const [labelError, setLabelError] = useState<string | null>(null);
  const [annotationError, setAnnotationError] = useState<string | null>(null);

  const stepIndex = WORKSPACE_WIZARD_STEPS.indexOf(step);

  const steps = useMemo(
    () => buildWorkspaceWizardSteps((id) => t(`steps.${stepLabelKey[id]}`)),
    [t],
  );

  const goToStep = useCallback((target: WorkspaceWizardStepId) => {
    setStepNavigating(true);
    setStep(target);
    setExpandedStep(target);
    setSubmitError(null);
    setStepNavigating(false);
  }, []);

  const validateCurrent = useCallback(async () => {
    const fields = workspaceStepFieldMap[step];
    const zodOk = await methods.trigger(fields);
    if (!zodOk) {
      return false;
    }

    if (step === "basic" && mode === "create") {
      const technical = methods.getValues("workspaceName").trim().toLowerCase();
      const nameIssue = validateTechnicalWorkspaceName(technical, {
        taken: isWorkspaceNameTaken(technical, initial?.id),
      });
      if (nameIssue) {
        methods.setError("workspaceName", {
          message: tForm(`errors.workspaceName.${nameIssue}`),
        });
        return false;
      }
    }

    if (step === "metadata") {
      const meta = validateWorkspaceMetadataStep(methods.getValues());
      setLabelError(meta.labelError);
      setAnnotationError(meta.annotationError);
      if (!meta.ok) {
        setSubmitError(t("errors.metadata"));
        return false;
      }
    }

    setSubmitError(null);
    return true;
  }, [initial?.id, isWorkspaceNameTaken, methods, mode, step, t, tForm]);

  const goNext = useCallback(async () => {
    if (!(await validateCurrent())) {
      return;
    }
    const currentIndex = WORKSPACE_WIZARD_STEPS.indexOf(step);
    const next = WORKSPACE_WIZARD_STEPS[currentIndex + 1];
    if (next) {
      const nextFurthest = Math.max(furthestStepIndex, currentIndex + 1);
      setFurthestStepIndex(nextFurthest);
      goToStep(next);
    }
  }, [furthestStepIndex, goToStep, step, validateCurrent]);

  const goBack = () => {
    const currentIndex = WORKSPACE_WIZARD_STEPS.indexOf(step);
    const prev = WORKSPACE_WIZARD_STEPS[currentIndex - 1];
    if (prev) {
      goToStep(prev);
    }
  };

  const onSubmit = async () => {
    if (!(await validateCurrent())) {
      return;
    }
    onComplete(workspaceFormToSubmitValues(methods.getValues()));
  };

  const onStepHeaderClick = (target: WorkspaceWizardStepId) => {
    if (target === expandedStep) {
      setExpandedStep(null);
      setStepNavigating(false);
      return;
    }
    const targetIndex = WORKSPACE_WIZARD_STEPS.indexOf(target);
    if (targetIndex > furthestStepIndex) {
      return;
    }
    goToStep(target);
  };

  const stepContent = useMemo(
    () => ({
      basic: <WorkspaceBasicStep mode={mode} />,
      metadata: (
        <WorkspaceMetadataStep
          labelError={labelError}
          annotationError={annotationError}
          onLabelErrorChange={setLabelError}
          onAnnotationErrorChange={setAnnotationError}
        />
      ),
    }),
    [annotationError, labelError, mode],
  );

  const nextStep = WORKSPACE_WIZARD_STEPS[stepIndex + 1];
  const nextStepLabel =
    nextStep != null
      ? t("nextStep", { step: t(`steps.${stepLabelKey[nextStep]}`) })
      : undefined;

  const breadcrumbLabel = mode === "create" ? t("breadcrumbLabelCreate") : t("breadcrumbLabelEdit");
  const title = mode === "create" ? t("titleCreate") : t("titleEdit");
  const subtitle =
    mode === "create" ? t("subtitleCreate") : (editSubtitle ?? t("subtitleEdit"));

  return (
    <FormProvider {...methods}>
      <div className="wizard-page-scrollpad pb-8">
        <DashboardPageHero
          breadcrumbLabel={breadcrumbLabel}
          crumbs={[
            { label: t("crumbs.home"), href: "/" },
            { label: t("crumbs.ai"), href: "/ai-models/overview" },
            { label: t("crumbs.projects"), href: "/ai-models/projects" },
            {
              label: mode === "create" ? t("crumbs.create") : t("crumbs.edit"),
            },
          ]}
          title={title}
          subtitle={subtitle}
          action={
            <Badge {...appWizardMetaBadgeProps}>
              {mode === "create" ? t("newBadge") : t("editBadge")}
            </Badge>
          }
        />

        <div className="grid grid-cols-1 gap-4 xl:grid-cols-12 xl:items-stretch xl:gap-5">
          <div className="min-w-0 xl:col-span-8">
            <WorkspaceCreationVerticalStepper
              steps={steps}
              expandedStep={expandedStep}
              furthestStepIndex={furthestStepIndex}
              stepNavigating={stepNavigating}
              onStepClick={onStepHeaderClick}
              ariaLabel={t("stepperLabel")}
              stepContent={stepContent}
              requiredStepIds={["basic"]}
              submitError={submitError}
            />
          </div>
          <WizardSummaryAside>
            <WorkspaceCompactSummary
              control={methods.control}
              mode={mode}
              stepIndex={stepIndex}
              stepTotal={WORKSPACE_WIZARD_STEPS.length}
              currentStepId={step}
              onContinue={() => void goNext()}
              onSubmit={() => void onSubmit()}
              onBack={goBack}
              nextStepLabel={nextStepLabel}
              continueDisabled={submitting}
              onCancel={onCancel}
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
          onCancel={onCancel}
          showPrimary
          onPrimaryClick={step === "metadata" ? () => void onSubmit() : () => void goNext()}
          primaryDisabled={submitting}
          primaryLabel={
            step === "metadata"
              ? mode === "create"
                ? t("createSubmit")
                : t("saveSubmit")
              : (nextStepLabel ?? t("continue"))
          }
          primaryMode={step === "metadata" ? "submit" : "continue"}
        />
      </div>
    </FormProvider>
  );
}