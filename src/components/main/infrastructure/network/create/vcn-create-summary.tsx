"use client";

import { appWizardMetaBadgeProps } from "@/components/common/app-badge-classes";
import {
  appWizardFooterOutlineActionClass,
  appWizardFooterPrimaryActionClass,
} from "@/components/common/app-button-classes";
import WizardSummaryFooterActions from "@/components/common/wizard-summary-footer-actions";
import WizardSummaryShell from "@/components/common/wizard-summary-shell";
import { Badge } from "@/components/ui/badge";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { ChevronDownIcon } from "@/icons";
import { getCompartmentLabel } from "@/components/main/compute/lib/compartments";
import { cn } from "@/utils";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { useWatch, type Control } from "react-hook-form";
import {
  buildDemoDnsDomain,
  suggestDnsLabelFromName,
} from "../lib/validate-cidr";
import type { VcnCreateFormValues, VcnWizardStepId } from "../lib/schema";

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-3 text-sm">
      <span className="text-muted-foreground-sm">{label}</span>
      <span className="max-w-[58%] text-end font-medium text-gray-900 dark:text-white/90">
        {value}
      </span>
    </div>
  );
}

interface VcnCreateSummaryProps {
  control: Control<VcnCreateFormValues>;
  className?: string;
  stepIndex?: number;
  stepTotal?: number;
  currentStepId?: VcnWizardStepId;
  onContinue?: () => void;
  onCreate?: () => void;
  onBack?: () => void;
  continueDisabled?: boolean;
  nextStepLabel?: string;
  onSaveDraft?: () => void;
  onCancel?: () => void;
  pauseMaxHeightUpdates?: boolean;
}

export default function VcnCreateSummary(props: VcnCreateSummaryProps) {
  const t = useTranslations("network.wizard.summary");
  const tWizard = useTranslations("network.wizard");
  const values = useWatch({ control: props.control }) as VcnCreateFormValues;
  const [mobileOpen, setMobileOpen] = useState(true);
  const notSelected = t("notSelected");
  const dnsLabel =
    values.dnsLabel?.trim() || suggestDnsLabelFromName(values.displayName || values.name || "");
  const dnsDomain =
    values.dnsHostnamesEnabled && dnsLabel
      ? buildDemoDnsDomain(dnsLabel, values.regionId)
      : notSelected;

  const showBack = Boolean(props.onBack && props.currentStepId !== "basic");
  const showCreate = props.currentStepId === "review" && Boolean(props.onCreate);
  const showContinue = !showCreate && Boolean(props.onContinue);
  const showPrimaryNav = showCreate || showContinue;

  const progressAriaLabel =
    props.stepIndex != null && props.stepTotal != null
      ? tWizard("stepOfTotal", { current: props.stepIndex + 1, total: props.stepTotal })
      : undefined;

  const summaryBody = (
    <div className="space-y-2.5 pb-1">
      <Row label={t("displayName")} value={values.displayName.trim() || notSelected} />
      <Row label={t("technicalName")} value={values.name.trim() || notSelected} />
      <Row
        label={t("compartment")}
        value={values.compartmentId ? getCompartmentLabel(values.compartmentId) : notSelected}
      />
      <Row
        label={t("cidr")}
        value={values.ipv4CidrBlocks?.map((b) => b.trim()).filter(Boolean).join(", ") || notSelected}
      />
      <Row label={t("dnsDomain")} value={dnsDomain} />
    </div>
  );

  const renderFooter = (surface: "desktop" | "mobile") => (
    <WizardSummaryFooterActions
      surface={surface}
      outlineActionClass={appWizardFooterOutlineActionClass}
      primaryActionClass={appWizardFooterPrimaryActionClass}
      backLabel={tWizard("back")}
      saveDraftLabel={tWizard("saveAsDraft")}
      cancelLabel={tWizard("cancel")}
      showBack={showBack}
      showPrimary={showPrimaryNav}
      onBack={props.onBack}
      onSaveDraft={props.onSaveDraft}
      onCancel={props.onCancel}
      onPrimaryClick={showCreate ? props.onCreate : props.onContinue}
      primaryDisabled={props.continueDisabled}
      primaryLabel={
        showCreate ? tWizard("createVcn") : (props.nextStepLabel ?? tWizard("continue"))
      }
      primaryMode={showCreate ? "launch" : "continue"}
    />
  );

  return (
    <>
      <WizardSummaryShell
        className={props.className}
        title={t("title")}
        headerAside={
          props.stepIndex != null && props.stepTotal != null ? (
            <Badge {...appWizardMetaBadgeProps} className="shrink-0">
              {tWizard("stepOfTotal", {
                current: props.stepIndex + 1,
                total: props.stepTotal,
              })}
            </Badge>
          ) : null
        }
        stepIndex={props.stepIndex}
        stepTotal={props.stepTotal}
        progressAriaLabel={progressAriaLabel}
        body={summaryBody}
        footer={renderFooter("desktop")}
        pauseMaxHeightUpdates={props.pauseMaxHeightUpdates}
      />
      <Collapsible open={mobileOpen} onOpenChange={setMobileOpen} className="xl:hidden">
        <CollapsibleTrigger className="flex w-full items-center justify-between rounded-md border border-gray-200 bg-white px-4 py-3 text-sm font-semibold text-brand-500 dark:border-gray-700 dark:bg-gray-900 dark:text-brand-200">
          {t("title")}
          <ChevronDownIcon
            className={cn("size-4 transition-transform", mobileOpen && "rotate-180")}
            aria-hidden
          />
        </CollapsibleTrigger>
        <CollapsibleContent className="mt-3 rounded-md border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/3">
          <div className="space-y-2.5">
            {summaryBody}
            <div className="space-y-3 border-t border-gray-200 pt-4 dark:border-gray-800">
              {renderFooter("mobile")}
            </div>
          </div>
        </CollapsibleContent>
      </Collapsible>
    </>
  );
}