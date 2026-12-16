"use client";

import SectionCard from "@/components/common/section-card";
import KeyValueRow from "@/components/common/key-value-row";
import { Link } from "@/i18n/navigation";
import { useClientBillingCurrency } from "@/components/main/billing/hooks/use-client-billing-currency";
import { formatDemoZeroHourly } from "@/lib/demo-pricing";
import {
  formatGpuConfig,
  formatRegion,
  formatVcpuRam,
} from "../lib/format-instance";
import { estimateInstanceCost } from "../lib/pricing";
import {
  resolveOperatingSystemLabel,
  resolveEnvironmentImageLabel,
} from "../lib/instance-record";
import { resolvePrivateIpDisplay, resolvePublicIpDisplay } from "../lib/instance-access";
import { resolvePublicIpMode } from "../lib/network-configuration";
import type { GpuInstanceRecord } from "../mock/types";
import GpuInstanceStatusBadge from "../shared/gpu-instance-status-badge";
import { gpuOutlineActionClass } from "../shared/gpu-button-classes";
import { useTranslations } from "next-intl";
import { useLocale } from "next-intl";

interface ProvisioningInstanceSummaryProps {
  instance: GpuInstanceRecord;
  instanceId: string;
  statusLabel: string;
  sticky?: boolean;
}

function formatIpDisplay(
  value: string,
  t: ReturnType<typeof useTranslations>,
): string {
  if (value === "pending") {
    return t("ipPending");
  }
  if (value === "not_configured") {
    return t("publicIpDisabled");
  }
  return value;
}

export default function ProvisioningInstanceSummary({
  instance,
  instanceId,
  statusLabel,
  sticky = true,
}: ProvisioningInstanceSummaryProps) {
  const t = useTranslations("gpuInstances.provisioning");
  const tStatus = useTranslations("gpuInstances.status");
  const locale = useLocale();
  const currency = useClientBillingCurrency();
  const { vcpu, ram } = formatVcpuRam(instance);
  const privateIp = resolvePrivateIpDisplay(instance);
  const publicIp = resolvePublicIpDisplay(instance);
  const publicMode = resolvePublicIpMode(instance.form);
  const cost = estimateInstanceCost(instance.form);

  return (
    <div className={sticky ? "lg:sticky lg:top-24 lg:self-start" : undefined}>
      <SectionCard title={t("summaryTitle")} compact>
        <div className="space-y-4">
          <div className="grid gap-3">
            <KeyValueRow label={t("instanceName")} value={instance.form.instanceName} />
            <KeyValueRow
              label={t("instanceId")}
              value={
                <span className="block max-w-full truncate font-mono text-xs" title={instance.id}>
                  {instance.id}
                </span>
              }
            />
            <KeyValueRow label={t("gpu")} value={formatGpuConfig(instance)} />
            <KeyValueRow label={t("vcpu")} value={vcpu} />
            <KeyValueRow label={t("ram")} value={ram} />
            <KeyValueRow label={t("region")} value={formatRegion(instance)} />
            <KeyValueRow
              label={t("operatingSystem")}
              value={resolveOperatingSystemLabel(instance.form)}
            />
            <KeyValueRow
              label={t("environment")}
              value={resolveEnvironmentImageLabel(instance.form)}
            />
            <KeyValueRow
              label={t("status")}
              value={
                <GpuInstanceStatusBadge
                  status={instance.status}
                  label={statusLabel || tStatus(instance.status)}
                />
              }
            />
          </div>

          <div className="border-t border-gray-200 pt-4 dark:border-gray-800">
            <p className="mb-3 text-sm font-semibold text-brand-emphasis">{t("networkTitle")}</p>
            <div className="grid gap-3">
              <KeyValueRow label={t("ip")} value={formatIpDisplay(privateIp, t)} />
              {publicMode !== "NONE" ? (
                <KeyValueRow label={t("publicIp")} value={formatIpDisplay(publicIp, t)} />
              ) : (
                <KeyValueRow label={t("publicIp")} value={t("publicIpDisabled")} />
              )}
            </div>
          </div>

          <div className="border-t border-gray-200 pt-4 dark:border-gray-800">
            <p className="mb-3 text-sm font-semibold text-brand-emphasis">{t("estimatedCostTitle")}</p>
            {cost.pricingIncomplete || cost.totalHourly == null ? (
              <p className="text-sm text-muted-foreground-sm">{t("pricingUnavailable")}</p>
            ) : (
              <dl className="space-y-2 text-sm">
                {cost.gpuHourly != null ? (
                  <div className="flex justify-between gap-2">
                    <dt className="text-muted-foreground-sm">{t("costGpu")}</dt>
                    <dd className="font-medium text-brand-emphasis">
                      {formatDemoZeroHourly(currency, locale)}
                    </dd>
                  </div>
                ) : null}
                {cost.storageHourly != null ? (
                  <div className="flex justify-between gap-2">
                    <dt className="text-muted-foreground-sm">{t("costStorage")}</dt>
                    <dd className="font-medium text-brand-emphasis">
                      {formatDemoZeroHourly(currency, locale)}
                    </dd>
                  </div>
                ) : null}
                <div className="flex justify-between gap-2 border-t border-gray-200 pt-2 dark:border-gray-800">
                  <dt className="font-medium text-brand-emphasis">{t("costHourlyTotal")}</dt>
                  <dd className="font-semibold text-brand-emphasis">
                    {formatDemoZeroHourly(currency, locale)}
                  </dd>
                </div>
                <p className="text-muted-foreground-xs">{t("costNote")}</p>
              </dl>
            )}
          </div>

          <Link
            href={`/infrastructure/gpu-instances/${instanceId}`}
            className={gpuOutlineActionClass}
          >
            {t("viewConfiguration")}
          </Link>
        </div>
      </SectionCard>
    </div>
  );
}