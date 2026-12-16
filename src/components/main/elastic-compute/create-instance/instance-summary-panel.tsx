"use client";

import KeyValueRow from "@/components/common/key-value-row";
import WizardSummaryShell from "@/components/common/wizard-summary-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Link } from "@/i18n/navigation";
import { ArrowRightIcon, PlusIcon } from "@/icons";
import { cn } from "@/utils";
import { useClientBillingCurrency } from "@/components/main/billing/hooks/use-client-billing-currency";
import { SHOW_WIZARD_ESTIMATED_BILLING } from "@/lib/demo-pricing";
import {
  DEMO_ELASTIC_GPU_HOUR_USD,
  DEMO_ELASTIC_MONTHLY_730_USD,
  DEMO_ELASTIC_STORAGE_HOUR_USD,
  DEMO_ELASTIC_TOTAL_HOUR_USD,
  formatDemoHourlyRate,
  formatDemoHourlyTotal,
} from "@/lib/demo-catalog-money";
import { useTranslations } from "next-intl";
import { useId, useState } from "react";

export default function InstanceSummaryPanel() {
  const t = useTranslations("createElasticInstance.summary");
  const currency = useClientBillingCurrency();
  const gpuHour = formatDemoHourlyRate(DEMO_ELASTIC_GPU_HOUR_USD, currency);
  const storageHour = formatDemoHourlyRate(DEMO_ELASTIC_STORAGE_HOUR_USD, currency);
  const totalHour = formatDemoHourlyTotal(DEMO_ELASTIC_TOTAL_HOUR_USD, currency);
  const monthlyEstimate = formatDemoHourlyTotal(DEMO_ELASTIC_MONTHLY_730_USD, currency);
  const reviewId = useId();
  const [reviewed, setReviewed] = useState(true);

  const summaryBody = (
    <div className="space-y-6 pb-1">
      <div>
        <p className="text-lg font-semibold text-gray-900 dark:text-white/90">llm-inference-03</p>
        <p className="mt-1 text-muted-foreground-sm">{t("meta")}</p>
      </div>

      <div className="space-y-3 pb-1">
        <KeyValueRow label={t("specGpu")} value={t("specGpuValue")} />
        <KeyValueRow label={t("specCompute")} value={t("specComputeValue")} />
        <KeyValueRow label={t("specStorage")} value={t("specStorageValue")} />
        <KeyValueRow label={t("specNetwork")} value={t("specNetworkValue")} />
      </div>
    </div>
  );

  const pricingPinned = (
    <div className="space-y-3">
      <p className="text-sm font-semibold text-gray-800 dark:text-white/90">{t("pricingHeading")}</p>
      <KeyValueRow
        label={t("costGpu")}
        value={gpuHour}
        valueClassName="font-medium text-gray-800 dark:text-white/90"
      />
      <KeyValueRow
        label={t("costStorage")}
        value={storageHour}
        valueClassName="font-medium text-gray-800 dark:text-white/90"
      />
      <div className="flex items-end justify-between gap-3 pt-2">
        <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
          {t("costTotal")}
        </span>
        <p className="text-end leading-none">
          <span className="kpi-value-duco text-2xl text-brand-emphasis">{totalHour}</span>
          <span className="ms-1 text-sm font-normal text-muted-foreground">/ hr</span>
        </p>
      </div>
      <p className="text-muted-foreground-sm">
        {t("monthlyEstimate", { estimate: monthlyEstimate })}
      </p>
      <p className="text-xs leading-5 text-gray-400 dark:text-gray-500">{t("pricingDisclaimer")}</p>
    </div>
  );

  const summaryFooter = (
    <div className="space-y-4">
      <div className="flex items-start gap-2">
        <Checkbox
          id={reviewId}
          checked={reviewed}
          onCheckedChange={(checked) => setReviewed(checked === true)}
        />
        <Label
          htmlFor={reviewId}
          className="text-sm leading-5 font-normal text-gray-600 dark:text-gray-400"
        >
          {t("reviewAck")}
        </Label>
      </div>

      <Button type="button" className="h-11 w-full rounded-md" disabled={!reviewed}>
        <PlusIcon className="size-4" />
        {t("submit")}
      </Button>

      <p className="text-center text-muted-foreground-xs">
        <Link
          href="/elastic-compute/manage-instances"
          className={cn(
            "inline-flex items-center justify-center gap-1 hover:text-brand-500 dark:hover:text-brand-200",
          )}
        >
          {t("nextLink")}
          <ArrowRightIcon className="size-3.5 rtl:rotate-180" />
        </Link>
      </p>
    </div>
  );

  return (
    <WizardSummaryShell
      showOnAllBreakpoints
      title={t("title")}
      headerAside={
        <Badge
          variant="light"
          color="primary"
          size="sm"
          className="rounded-full bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-200"
        >
          <span
            className="size-1.5 shrink-0 rounded-full bg-brand-500 dark:bg-brand-400"
            aria-hidden
          />
          {t("readyBadge")}
        </Badge>
      }
      body={summaryBody}
      pinnedChrome={SHOW_WIZARD_ESTIMATED_BILLING ? pricingPinned : undefined}
      footer={summaryFooter}
    />
  );
}