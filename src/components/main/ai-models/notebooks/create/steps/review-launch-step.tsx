"use client";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { PencilIcon } from "@/icons";
import { useClientBillingCurrency } from "@/components/main/billing/hooks/use-client-billing-currency";
import { useProjectsStore } from "@/components/main/ai-models/projects/hooks/use-projects-store";
import { projectPrimaryLabel } from "@/components/main/ai-models/projects/lib/display";
import { formatDemoZeroHourly, SHOW_WIZARD_ESTIMATED_BILLING } from "@/lib/demo-pricing";
import { useTranslations } from "next-intl";
import { Controller, useFormContext } from "react-hook-form";
import { NOTEBOOK_WIZARD_FIELD_IDS } from "../notebook-wizard-scroll";
import { estimateNotebookPrice } from "../../lib/pricing";
import { formatNotebookRegion } from "../../lib/format";
import type { NotebookFormValues, NotebookWizardStepId } from "../../lib/schema";
import { DEFAULT_SSH_KEYS } from "@/components/main/infrastructure/gpu-instances/mock/catalog";
import { SEED_FILE_SYSTEMS } from "@/components/main/storage/file-systems/mock/seed";
import { listPaasSecurityGroups } from "@/components/main/paas-journeys/components/paas-networking-fields";
import {
  getNotebookComputePlan,
  getNotebookEnvironment,
  getStorageOption,
} from "../../mock/catalog";

export type NotebookReviewEditHandler = (
  step: NotebookWizardStepId,
  fieldAnchorId?: string,
) => void;

function ReviewRow({
  label,
  value,
  onEdit,
  editLabel,
}: {
  label: string;
  value: string;
  onEdit?: () => void;
  editLabel: string;
}) {
  return (
    <div className="rounded-md border border-gray-200 px-3 py-2 dark:border-gray-800">
      <div className="flex items-start justify-between gap-2">
        <p className="text-xs text-muted-foreground-xs">{label}</p>
        {onEdit ? (
          <Button
            type="button"
            variant="link"
            size="sm"
            className="h-auto shrink-0 gap-1 px-0 py-0 text-brand-500"
            onClick={onEdit}
          >
            <PencilIcon className="size-3.5" aria-hidden />
            <span className="hidden sm:inline">{editLabel}</span>
            <span className="sr-only sm:hidden">{editLabel}</span>
          </Button>
        ) : null}
      </div>
      <p className="mt-0.5 break-words text-sm font-medium text-gray-900 dark:text-white/90">
        {value}
      </p>
    </div>
  );
}

export default function NotebookReviewLaunchStep({
  onEdit,
}: {
  onEdit?: NotebookReviewEditHandler;
}) {
  const t = useTranslations("aiModels.notebooks.wizard.review");
  const tCommon = useTranslations("common");
  const tKind = useTranslations("paasJourneys.principals.kind");
  const currency = useClientBillingCurrency();
  const { getProject } = useProjectsStore();
  const editLabel = tCommon("edit");
  const {
    watch,
    control,
    formState: { errors },
  } = useFormContext<NotebookFormValues>();
  const values = watch();
  const env = getNotebookEnvironment(values.environmentId);
  const plan = values.computePlanId ? getNotebookComputePlan(values.computePlanId) : undefined;
  const storage =
    values.storageMode === "custom" ? getStorageOption(values.workspaceStorageGb) : undefined;
  const pricing = estimateNotebookPrice(values);
  const project = getProject(values.projectId);
  const fileShare = SEED_FILE_SYSTEMS.find((fs) => fs.id === values.fileShareId);
  const securityGroup = values.securityGroupId
    ? listPaasSecurityGroups().find((g) => g.id === values.securityGroupId)
    : undefined;
  const sshKeyLabels = (values.sshKeyIds ?? []).map(
    (id) => DEFAULT_SSH_KEYS.find((k) => k.id === id)?.name ?? id,
  );
  const principals = values.accessPrincipals ?? [];
  const tags = values.tags ?? [];

  const edit = (step: NotebookWizardStepId, fieldAnchorId?: string) =>
    onEdit ? () => onEdit(step, fieldAnchorId) : undefined;

  const networkingValue = values.fqdn?.trim()
    ? t("networkingValue", { fqdn: values.fqdn.trim(), port: values.servicePort ?? 443 })
    : t("networkingUnset");

  const rows: { label: string; value: string; onEdit?: () => void }[] = [
    {
      label: t("notebookName"),
      value: values.technicalName,
      onEdit: edit("basic", NOTEBOOK_WIZARD_FIELD_IDS.technicalName),
    },
    {
      label: t("compartment"),
      value: project ? projectPrimaryLabel(project) : "—",
      onEdit: edit("basic", NOTEBOOK_WIZARD_FIELD_IDS.project),
    },
    {
      label: t("region"),
      value: formatNotebookRegion(values.regionId),
      onEdit: edit("basic", NOTEBOOK_WIZARD_FIELD_IDS.region),
    },
    {
      label: t("environment"),
      value: env
        ? env.imageVersion
          ? t("environmentValue", { name: env.name, version: env.imageVersion })
          : env.name
        : "—",
      onEdit: edit("environment", NOTEBOOK_WIZARD_FIELD_IDS.environment),
    },
    {
      label: t("compute"),
      value: plan
        ? plan.computeType === "gpu"
          ? `${plan.gpuModel} · ${plan.gpuQuantity ?? 1} GPU`
          : `${plan.name} · ${plan.vcpu} vCPU / ${plan.ramGb} GB`
        : "—",
      onEdit: edit("compute", NOTEBOOK_WIZARD_FIELD_IDS.compute),
    },
    {
      label: t("storage"),
      value: storage ? `${storage.sizeGb} GB` : t("storageDefault"),
      onEdit: edit("storage", NOTEBOOK_WIZARD_FIELD_IDS.storage),
    },
    {
      label: t("autoStop"),
      value: values.autoStopEnabled
        ? t("autoStopOn", { minutes: values.idleTimeoutMinutes })
        : t("autoStopOff"),
      onEdit: edit("storage", NOTEBOOK_WIZARD_FIELD_IDS.autoStop),
    },
    {
      label: t("fileShare"),
      value: fileShare?.name ?? t("fileShareNone"),
      onEdit: edit("storage", NOTEBOOK_WIZARD_FIELD_IDS.fileShare),
    },
    {
      label: t("sshKeys"),
      value: sshKeyLabels.length > 0 ? sshKeyLabels.join(", ") : t("sshKeysNone"),
      onEdit: edit("storage", NOTEBOOK_WIZARD_FIELD_IDS.sshKeys),
    },
    {
      label: t("networking"),
      value: networkingValue,
      onEdit: edit("storage", NOTEBOOK_WIZARD_FIELD_IDS.networking),
    },
    {
      label: t("securityGroup"),
      value: securityGroup?.name ?? t("securityGroupNone"),
      onEdit: edit("storage", NOTEBOOK_WIZARD_FIELD_IDS.networking),
    },
    {
      label: t("accessPrincipals"),
      value:
        principals.length > 0
          ? principals.map((p) => `${tKind(p.kind)}: ${p.label}`).join(", ")
          : t("accessPrincipalsNone"),
      onEdit: edit("storage", NOTEBOOK_WIZARD_FIELD_IDS.access),
    },
    {
      label: t("tags"),
      value: tags.length > 0 ? tags.join(", ") : t("tagsNone"),
      onEdit: edit("storage", NOTEBOOK_WIZARD_FIELD_IDS.tags),
    },
  ];

  return (
    <div className="flex max-w-3xl flex-col gap-6">
      <div>
        <h2 className="font-duco text-lg font-semibold text-gray-900 dark:text-white/90">
          {t("title")}
        </h2>
        <p className="mt-1 text-muted-foreground-sm">{t("subtitle")}</p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {rows.map((row) => (
          <ReviewRow
            key={row.label}
            label={row.label}
            value={row.value}
            onEdit={row.onEdit}
            editLabel={editLabel}
          />
        ))}
      </div>

      {SHOW_WIZARD_ESTIMATED_BILLING ? (
        <div className="rounded-md border border-gray-200 bg-gray-50 px-4 py-3 dark:border-gray-800 dark:bg-gray-900/40">
          <p className="text-sm font-semibold text-gray-900 dark:text-white/90">
            {t("estimatedCost")}
          </p>
          <p className="mt-1 text-sm text-brand-500">
            {pricing.hasPricing && pricing.totalHourlyUsd != null
              ? t("priceHourly", { amount: formatDemoZeroHourly(currency) })
              : t("priceUnavailable")}
          </p>
          <p className="mt-1 text-xs text-muted-foreground-xs">{t("priceDisclaimer")}</p>
        </div>
      ) : null}

      <Field data-invalid={Boolean(errors.termsAccepted)}>
        <div className="flex items-start gap-3">
          <Controller
            control={control}
            name="termsAccepted"
            rules={{ validate: (value) => value === true || t("termsRequired") }}
            render={({ field }) => (
              <Checkbox checked={field.value === true} onCheckedChange={field.onChange} />
            )}
          />
          <FieldLabel className="font-normal">{t("termsLabel")}</FieldLabel>
        </div>
        <FieldError errors={[errors.termsAccepted]} />
      </Field>
    </div>
  );
}
