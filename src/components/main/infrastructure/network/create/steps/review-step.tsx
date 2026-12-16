"use client";

import { Button } from "@/components/ui/button";
import KeyValueRow from "@/components/common/key-value-row";
import { PencilIcon } from "@/icons";
import { getCompartmentLabel } from "@/components/main/compute/lib/compartments";
import { useTranslations } from "next-intl";
import { Checkbox } from "@/components/ui/checkbox";
import { Controller, useFormContext, useWatch } from "react-hook-form";
import {
  buildDemoDnsDomain,
  suggestDnsLabelFromName,
} from "../../lib/validate-cidr";
import type { VcnCreateFormValues, VcnWizardStepId } from "../../lib/schema";
import VcnWizardStepIntro from "../vcn-wizard-step-intro";

export type VcnReviewEditHandler = (stepId: VcnWizardStepId) => void;

export default function VcnReviewStep({ onEdit }: { onEdit: VcnReviewEditHandler }) {
  const t = useTranslations("network.wizard.review");
  const tWizard = useTranslations("network.wizard");
  const {
    control,
    formState: { errors },
  } = useFormContext<VcnCreateFormValues>();
  const v = useWatch({ control }) as VcnCreateFormValues;
  const dnsLabel = v.dnsLabel?.trim() || suggestDnsLabelFromName(v.displayName || v.name || "vcn");
  const dnsDomain = v.dnsHostnamesEnabled
    ? buildDemoDnsDomain(dnsLabel, v.regionId)
    : "—";

  return (
    <div className="flex max-w-3xl flex-col gap-5">
      <VcnWizardStepIntro title={t("title")} subtitle={t("subtitle")} />
      <ReviewSection title={t("sections.basic")} editLabel={t("edit")} onEdit={() => onEdit("basic")}>
        <KeyValueRow label={t("displayName")} value={v.displayName || "—"} />
        <KeyValueRow label={t("technicalName")} value={v.name || "—"} />
        <KeyValueRow label={t("compartment")} value={getCompartmentLabel(v.compartmentId)} />
        <KeyValueRow label={t("networking")} value={tWizard("basic.networkingTypeVcn")} />
      </ReviewSection>
      <ReviewSection title={t("sections.cidr")} editLabel={t("edit")} onEdit={() => onEdit("cidr")}>
        <KeyValueRow
          label={t("ipv4Cidr")}
          value={v.ipv4CidrBlocks?.filter((b) => b.trim()).join(", ") || "—"}
        />
      </ReviewSection>
      <ReviewSection title={t("sections.dns")} editLabel={t("edit")} onEdit={() => onEdit("dns")}>
        <KeyValueRow
          label={t("dnsHostnames")}
          value={v.dnsHostnamesEnabled ? tWizard("enabled") : tWizard("disabled")}
        />
        <KeyValueRow label={t("dnsDomain")} value={dnsDomain} />
        <KeyValueRow label={t("dhcpResolver")} value={tWizard("dns.resolverInternetVcn")} />
        <KeyValueRow
          label={t("searchDomainType")}
          value={tWizard(`dns.searchDomain.${v.dnsSearchDomainType ?? "vcn"}`)}
        />
        <KeyValueRow label={t("tags")} value={String(v.tags.length)} />
      </ReviewSection>

      <section className="rounded-lg border border-gray-200 px-3 py-3 dark:border-gray-800">
        <h3 className="text-sm font-semibold text-gray-800 dark:text-white/90">
          {t("confirmationTitle")}
        </h3>
        <p className="text-muted-foreground-xs">{t("confirmationDescription")}</p>
        <Controller
          control={control}
          name="termsAccepted"
          render={({ field }) => (
            <label className="mt-3 flex cursor-pointer items-start gap-3">
              <Checkbox
                checked={field.value}
                onCheckedChange={(checked) => field.onChange(Boolean(checked))}
              />
              <span className="text-sm text-gray-600 dark:text-gray-300">{t("terms")}</span>
            </label>
          )}
        />
        {errors.termsAccepted?.message ? (
          <p className="mt-2 text-sm text-brand-magenta-500" role="alert">
            {errors.termsAccepted.message}
          </p>
        ) : null}
        <p className="mt-3 text-muted-foreground-xs">{t("afterLaunchNote")}</p>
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
  children: React.ReactNode;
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