"use client";

import DashboardPageHero from "@/components/common/dashboard-page-hero";
import {
  appWizardFooterOutlineActionClass,
  appWizardFooterPrimaryActionClass,
} from "@/components/common/app-button-classes";
import WizardPageMobileFooter from "@/components/common/wizard-page-mobile-footer";
import { Button } from "@/components/ui/button";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import { useMemo, useState, type ReactNode } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { useAiDeploymentsStore } from "../deployments/hooks/use-ai-deployments-store";
import type { CustomerModelRecord } from "../lib/customer-model-types";
import {
  customerModelStepFieldMap,
  customerModelWizardSchema,
  getDefaultCustomerModelValues,
  type CustomerModelWizardSchema,
  type CustomerModelWizardStepId,
} from "../lib/customer-model-schema";
import {
  CustomerModelCapabilitiesStep,
  CustomerModelIdentityStep,
  CustomerModelSourceStep,
} from "./customer-model-form-steps";
import CustomerModelVerticalStepper from "./customer-model-vertical-stepper";
import WizardSummaryAside from "@/components/common/wizard-summary-aside";
import CustomerModelWizardSummary from "./customer-model-wizard-summary";

const stepOrder: CustomerModelWizardStepId[] = ["identity", "source", "capabilities"];

function recordFromValues(
  values: CustomerModelWizardSchema,
  status: CustomerModelRecord["status"],
  existing?: CustomerModelRecord,
): CustomerModelRecord {
  const now = new Date().toISOString();
  return {
    id: existing?.id ?? values.identifier,
    organizationId: existing?.organizationId ?? "org-gitex-001",
    ownership: "CUSTOMER",
    displayName: values.displayName,
    identifier: values.identifier,
    description: values.description,
    category: values.category,
    sourceType: values.sourceType,
    sourceReference: values.sourceReference,
    revision: values.revision,
    visibility: values.visibility,
    capabilities: values.capabilities,
    inputModalities: values.inputModalities,
    outputModalities: values.outputModalities,
    contextWindow: values.contextWindow,
    maxOutputTokens: values.maxOutputTokens,
    status,
    createdAt: existing?.createdAt ?? now,
    updatedAt: now,
  };
}

interface RegisterModelWizardProps {
  initialRecord?: CustomerModelRecord;
  mode?: "create" | "edit";
}

export default function RegisterModelWizard({
  initialRecord,
  mode = "create",
}: RegisterModelWizardProps) {
  const t = useTranslations("aiModels.myModels.wizard");
  const router = useRouter();
  const { upsertCustomerModel } = useAiDeploymentsStore();
  const [step, setStep] = useState<CustomerModelWizardStepId>("identity");
  const [furthestStepIndex, setFurthestStepIndex] = useState(0);
  const [busy, setBusy] = useState(false);

  const defaults = useMemo(() => {
    if (!initialRecord) {
      return getDefaultCustomerModelValues();
    }
    return {
      displayName: initialRecord.displayName,
      identifier: initialRecord.identifier,
      description: initialRecord.description ?? "",
      category: initialRecord.category,
      sourceType: initialRecord.sourceType,
      sourceReference: initialRecord.sourceReference,
      revision: initialRecord.revision ?? "main",
      visibility: initialRecord.visibility,
      capabilities: initialRecord.capabilities,
      inputModalities: initialRecord.inputModalities,
      outputModalities: initialRecord.outputModalities,
      contextWindow: initialRecord.contextWindow,
      maxOutputTokens: initialRecord.maxOutputTokens,
    } satisfies CustomerModelWizardSchema;
  }, [initialRecord]);

  const methods = useForm<CustomerModelWizardSchema>({
    resolver: zodResolver(customerModelWizardSchema),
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

  const validateStep = async () => methods.trigger(customerModelStepFieldMap[step]);

  const goNext = async () => {
    const ok = await validateStep();
    if (!ok) return;
    const nextIndex = Math.min(stepIndex + 1, stepOrder.length - 1);
    setStep(stepOrder[nextIndex]);
    setFurthestStepIndex((v) => Math.max(v, nextIndex));
  };

  const goBack = () => {
    setStep(stepOrder[Math.max(stepIndex - 1, 0)]);
  };

  const save = async (status: CustomerModelRecord["status"], deployAfter: boolean) => {
    if (busy) return;
    const ok = await methods.trigger();
    if (!ok) return;
    setBusy(true);
    const values = methods.getValues();
    const record = recordFromValues(values, status, initialRecord);
    upsertCustomerModel(record);
    if (deployAfter) {
      router.push(`/ai-models/deployments/create?model=${record.id}`);
      return;
    }
    router.push("/ai-models/deployments");
  };

  const stepContent: Record<CustomerModelWizardStepId, ReactNode> = {
    identity: <CustomerModelIdentityStep />,
    source: <CustomerModelSourceStep />,
    capabilities: <CustomerModelCapabilitiesStep />,
  };

  const values = methods.watch();
  const nextStep = stepOrder[stepIndex + 1];
  const nextStepLabel =
    nextStep != null ? t("nextStep", { step: t(`stepTitles.${nextStep}`) }) : undefined;

  return (
    <FormProvider {...methods}>
      <div className="wizard-page-scrollpad pb-2">
        <DashboardPageHero
          breadcrumbLabel={t("breadcrumbLabel")}
          crumbs={[
            { label: t("crumbs.home"), href: "/" },
            { label: t("crumbs.catalog"), href: "/ai-models" },
            { label: t("crumbs.modelService"), href: "/ai-models/deployments" },
            { label: mode === "edit" ? t("crumbs.edit") : t("crumbs.create") },
          ]}
          title={mode === "edit" ? t("editTitle") : t("title")}
          subtitle={t("subtitle")}
        />

        <div className="grid grid-cols-1 gap-4 xl:grid-cols-12 xl:items-stretch xl:gap-5">
          <div className="min-w-0 xl:col-span-8">
            <CustomerModelVerticalStepper
              steps={steps}
              currentStep={step}
              furthestStepIndex={furthestStepIndex}
              onStepClick={setStep}
              ariaLabel={t("stepperLabel")}
              stepContent={stepContent}
            />
          </div>
          <WizardSummaryAside>
            <CustomerModelWizardSummary
              values={values}
              stepIndex={stepIndex}
              stepTotal={stepOrder.length}
              currentStepId={step}
              mode={mode}
              onContinue={() => void goNext()}
              continueDisabled={busy}
              nextStepLabel={nextStepLabel}
              onSaveDraft={() => void save("DRAFT", false)}
              onRegister={() => void save("READY", false)}
              onSaveAndDeploy={() => void save("READY", true)}
              cancelHref="/ai-models/deployments"
            />
          </WizardSummaryAside>
        </div>

        <WizardPageMobileFooter
          outlineActionClass={appWizardFooterOutlineActionClass}
          primaryActionClass={appWizardFooterPrimaryActionClass}
          backLabel={t("back")}
          saveDraftLabel={t("saveDraft")}
          cancelLabel={t("cancel")}
          showBack
          backDisabled={stepIndex === 0}
          onBack={goBack}
          cancelHref="/ai-models/deployments"
          showPrimary={step !== "capabilities"}
          onPrimaryClick={() => void goNext()}
          primaryDisabled={busy}
          primaryLabel={nextStepLabel ?? t("continue")}
          primaryMode="continue"
          dualPrimary={
            step === "capabilities"
              ? {
                  outline: {
                    label: mode === "edit" ? t("saveChanges") : t("register"),
                    onClick: () => void save("READY", false),
                    disabled: busy,
                    variant: "outline",
                  },
                  primary: {
                    label: t("saveAndDeploy"),
                    onClick: () => void save("READY", true),
                    disabled: busy,
                    variant: "primary",
                  },
                }
              : undefined
          }
        />
      </div>
    </FormProvider>
  );
}