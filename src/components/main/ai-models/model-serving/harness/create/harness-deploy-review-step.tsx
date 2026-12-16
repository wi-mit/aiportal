"use client";

import KeyValueRow from "@/components/common/key-value-row";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  HARNESS_CATALOG,
  type CodingStrategy,
  type HarnessId,
} from "@/components/main/paas-journeys/mock/harness-catalog";
import { AIPORTAL_DEMO_MODELS } from "@/components/main/paas-journeys/mock/aiportal-models";
import { PencilIcon } from "@/icons";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import {
  isHarnessBundledVoiceModel,
  type ProfilingScheduleMode,
} from "../lib/harness-models";
import type { HarnessAuthMode, HarnessDeploymentModel } from "../mock/types";
import type { HarnessWizardStepId } from "./harness-deploy-stepper";

export type HarnessReviewEditHandler = (stepId: HarnessWizardStepId) => void;

interface HarnessDeployReviewStepProps {
  harnessId: HarnessId;
  strategy?: CodingStrategy;
  models: HarnessDeploymentModel[];
  endpointName: string;
  compartmentLabel: string;
  authMode: HarnessAuthMode;
  profileSessionCount: number;
  fqdn: string;
  port: number;
  securityGroupId: string;
  vcnLabel: string;
  subnetLabel: string;
  tags: string[];
  slaBased: boolean;
  scheduleMode: ProfilingScheduleMode;
  scheduledAt: string;
  termsAccepted: boolean;
  onTermsAcceptedChange: (value: boolean) => void;
  termsError?: string;
  onEdit: HarnessReviewEditHandler;
}

export default function HarnessDeployReviewStep({
  harnessId,
  strategy,
  models,
  endpointName,
  compartmentLabel,
  authMode,
  profileSessionCount,
  fqdn,
  port,
  securityGroupId,
  vcnLabel,
  subnetLabel,
  tags,
  slaBased,
  scheduleMode,
  scheduledAt,
  termsAccepted,
  onTermsAcceptedChange,
  termsError,
  onEdit,
}: HarnessDeployReviewStepProps) {
  const t = useTranslations("aiModels.modelServing.harness.wizard");
  const tReview = useTranslations("aiModels.modelServing.harness.wizard.review");
  const harness = HARNESS_CATALOG.find((item) => item.id === harnessId);
  const host = fqdn.trim() || `${endpointName.trim()}.aiportal.local`;

  return (
    <div className="flex max-w-3xl flex-col gap-5">
      <div>
        <h2 className="text-lg font-semibold text-gray-800 dark:text-white/90">{tReview("title")}</h2>
        <p className="mt-1 text-muted-foreground-sm">{tReview("subtitle")}</p>
      </div>

      <ReviewSection
        title={tReview("sections.harness")}
        editLabel={tReview("edit")}
        onEdit={() => onEdit("harness")}
      >
        <KeyValueRow label={t("endpointName")} value={endpointName.trim() || "—"} />
        <KeyValueRow label={t("compartment")} value={compartmentLabel || "—"} />
        <KeyValueRow
          label={t("summary.harness")}
          value={harness ? t(`harness.${harness.nameKey}`) : "—"}
        />
        {strategy ? (
          <KeyValueRow label={t("strategy")} value={t(`strategies.${strategy}`)} />
        ) : null}
        {models.map((model, index) => (
          <KeyValueRow
            key={`${model.modelId}-${index}`}
            label={t("models.rowTitle", { n: index + 1 })}
            value={`${
              AIPORTAL_DEMO_MODELS.find((m) => m.id === model.modelId)?.name ?? model.modelId
            } · ${t(`sla.${model.sla}`)}${
              model.judge ? ` · ${t("models.judge")}` : ""
            }${
              isHarnessBundledVoiceModel(model.modelId)
                ? ` · ${t("models.noCharge")}`
                : ""
            }`}
          />
        ))}
      </ReviewSection>

      <ReviewSection
        title={tReview("sections.profile")}
        editLabel={tReview("edit")}
        onEdit={() => onEdit("profile")}
      >
        <KeyValueRow
          label={t("summary.profile")}
          value={String(profileSessionCount)}
        />
      </ReviewSection>

      <ReviewSection
        title={tReview("sections.deploy")}
        editLabel={tReview("edit")}
        onEdit={() => onEdit("deploy")}
      >
        <KeyValueRow label={tReview("host")} value={host} />
        <KeyValueRow label={tReview("port")} value={String(port)} />
        <KeyValueRow label={tReview("vcn")} value={vcnLabel || "—"} />
        <KeyValueRow label={tReview("subnet")} value={subnetLabel || "—"} />
        <KeyValueRow
          label={tReview("securityGroup")}
          value={securityGroupId.trim() || tReview("notSet")}
        />
        <KeyValueRow
          label={t("summary.auth")}
          value={t(`auth.modes.${authMode}.title`)}
        />
        <KeyValueRow
          label={t("sections.tags")}
          value={tags.length ? tags.join(", ") : tReview("notSet")}
        />
        {slaBased ? (
          <KeyValueRow
            label={t("schedule.mode")}
            value={t(`schedule.modes.${scheduleMode}`)}
          />
        ) : null}
        {slaBased && scheduleMode === "schedule" ? (
          <KeyValueRow label={t("schedule.at")} value={scheduledAt || "—"} />
        ) : null}
      </ReviewSection>

      <section className="rounded-lg border border-gray-200 px-3 py-3 dark:border-gray-800">
        <h3 className="text-sm font-semibold text-gray-800 dark:text-white/90">
          {tReview("confirmationTitle")}
        </h3>
        <p className="text-muted-foreground-xs">{tReview("confirmationDescription")}</p>
        <label className="mt-3 flex cursor-pointer items-start gap-3">
          <Checkbox
            checked={termsAccepted}
            onCheckedChange={(value) => onTermsAcceptedChange(Boolean(value))}
          />
          <span className="text-sm text-gray-600 dark:text-gray-300">{tReview("terms")}</span>
        </label>
        {termsError ? (
          <p className="mt-2 text-sm text-brand-magenta-500" role="alert">
            {termsError}
          </p>
        ) : null}
        <p className="mt-3 text-muted-foreground-xs">{tReview("afterLaunchNote")}</p>
      </section>
    </div>
  );
}

function ReviewSection({
  title,
  children,
  editLabel,
  onEdit,
}: {
  title: string;
  children: ReactNode;
  editLabel: string;
  onEdit: () => void;
}) {
  return (
    <div className="rounded-lg border border-gray-200 p-3 dark:border-gray-800">
      <div className="mb-2 flex items-center justify-between gap-2">
        <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground-sm">
          {title}
        </p>
        <Button type="button" variant="ghost" size="sm" className="h-8 gap-1 px-2" onClick={onEdit}>
          <PencilIcon className="size-3.5" aria-hidden />
          {editLabel}
        </Button>
      </div>
      <div className="space-y-1">{children}</div>
    </div>
  );
}