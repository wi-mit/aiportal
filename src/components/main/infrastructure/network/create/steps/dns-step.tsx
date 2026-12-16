"use client";

import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import NetworkAccessMethodCard from "@/components/main/infrastructure/gpu-instances/shared/network-access-method-card";
import { GearTwoIcon, GlobeIcon } from "@/icons";
import { isCustomDnsResolverEnabled } from "../../lib/aiportal-network-policy";
import { useTranslations } from "next-intl";
import { useMemo } from "react";
import { Controller, useFormContext } from "react-hook-form";
import {
  buildDemoDnsDomain,
  suggestDnsLabelFromName,
} from "../../lib/validate-cidr";
import type { VcnCreateFormValues } from "../../lib/schema";
import VcnTagsEditor from "../../shared/vcn-tags-editor";
import VcnWizardStepIntro from "../vcn-wizard-step-intro";

export default function VcnDnsStep() {
  const t = useTranslations("network.wizard.dns");
  const { register, control, watch } = useFormContext<VcnCreateFormValues>();
  const dnsEnabled = watch("dnsHostnamesEnabled");
  const displayName = watch("displayName");
  const name = watch("name");
  const dnsLabel = watch("dnsLabel");
  const regionId = watch("regionId");

  const dnsPreview = useMemo(() => {
    if (!dnsEnabled) {
      return null;
    }
    const label = dnsLabel?.trim() || suggestDnsLabelFromName(displayName || name || "vcn");
    return buildDemoDnsDomain(label, regionId);
  }, [dnsEnabled, dnsLabel, displayName, name, regionId]);

  const searchDomainItems = [
    { value: "subnet", label: t("searchDomain.subnet") },
    { value: "vcn", label: t("searchDomain.vcn") },
    { value: "custom", label: t("searchDomain.custom") },
  ];

  return (
    <div className="flex max-w-3xl flex-col gap-5">
      <VcnWizardStepIntro title={t("title")} subtitle={t("subtitle")} />
      <div className="space-y-3 rounded-lg border border-gray-200 p-4 dark:border-gray-800">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="font-medium">{t("dnsHostnamesLabel")}</p>
            <p className="text-muted-foreground-xs">{t("dnsHostnamesHint")}</p>
          </div>
          <Controller
            control={control}
            name="dnsHostnamesEnabled"
            render={({ field }) => (
              <Switch checked={field.value} onCheckedChange={field.onChange} />
            )}
          />
        </div>
        {dnsEnabled ? (
          <>
            <Field>
              <FieldLabel>{t("dnsLabel")}</FieldLabel>
              <Input {...register("dnsLabel")} placeholder={t("dnsLabelPlaceholder")} />
            </Field>
            <p className="text-sm text-muted-foreground-sm">
              {t("dnsDomainPreview")}:{" "}
              <span className="font-medium text-gray-900 dark:text-white/90">
                {dnsPreview ?? "—"}
              </span>
            </p>
          </>
        ) : null}
      </div>
      <div className="space-y-3 rounded-lg border border-gray-200 p-4 dark:border-gray-800">
        <div>
          <p className="font-medium">{t("dhcpTitle")}</p>
          <p className="text-muted-foreground-xs">{t("dhcpHint")}</p>
        </div>
        <Field>
          <FieldLabel>{t("dhcpResolver")}</FieldLabel>
          <div className="grid gap-2 sm:grid-cols-2">
            <NetworkAccessMethodCard
              selected
              disabled
              title={t("resolverInternetVcn")}
              description={t("resolverInternetVcnDescription")}
              icon={<GlobeIcon className="size-5" aria-hidden />}
              onSelect={() => undefined}
            />
            <NetworkAccessMethodCard
              selected={false}
              disabled={!isCustomDnsResolverEnabled()}
              title={t("dhcpCustomResolver")}
              description={t("dhcpCustomResolverDescription")}
              icon={<GearTwoIcon className="size-5" aria-hidden />}
              onSelect={() => undefined}
            />
          </div>
          {!isCustomDnsResolverEnabled() ? (
            <p className="mt-1 text-xs text-muted-foreground-xs">{t("dhcpResolverReadOnly")}</p>
          ) : null}
        </Field>
        <Field>
          <FieldLabel>{t("searchDomainType")}</FieldLabel>
          <Controller
            control={control}
            name="dnsSearchDomainType"
            render={({ field }) => (
              <Select
                items={searchDomainItems}
                value={field.value}
                onValueChange={(value) => {
                  if (value) {
                    field.onChange(value);
                  }
                }}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {searchDomainItems.map((item) => (
                    <SelectItem key={item.value} value={item.value}>
                      {item.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
        </Field>
        {watch("dnsSearchDomainType") === "custom" ? (
          <Field>
            <FieldLabel>{t("customSearchDomain")}</FieldLabel>
            <Input {...register("customDnsSearchDomain")} placeholder={t("customSearchDomainPlaceholder")} />
          </Field>
        ) : null}
      </div>
      <VcnTagsEditor />
      <p className="text-muted-foreground-xs">{t("serviceNote")}</p>
    </div>
  );
}