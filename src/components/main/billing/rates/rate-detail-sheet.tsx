"use client";

import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Badge } from "@/components/ui/badge";
import { getRegionLabel } from "@/components/main/infrastructure/gpu-instances/lib/compatibility";
import { useFormatter, useTranslations } from "next-intl";
import { formatTableRateCompact } from "../lib/demo-display";
import { portalServiceKeyFromRate, portalServiceMessageKey } from "../lib/service-labels";
import type { BillingCurrency, BillingRate, BillingRateStatus, ChargeType } from "../mock/types";

interface RateDetailSheetProps {
  rate: BillingRate | null;
  displayCurrency: BillingCurrency;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

function statusColor(status: BillingRateStatus): "success" | "warning" | "error" {
  if (status === "active") return "success";
  if (status === "scheduled") return "warning";
  return "error";
}

function chargeColor(charge: ChargeType): "success" | "info" | "warning" | "error" | "light" {
  if (charge === "compute") return "info";
  if (charge === "storage") return "success";
  if (charge === "inference") return "warning";
  if (charge === "networking") return "light";
  return "light";
}

export default function RateDetailSheet({
  rate,
  displayCurrency,
  open,
  onOpenChange,
}: RateDetailSheetProps) {
  const t = useTranslations("billing.rates");
  const tPortal = useTranslations("billing.portalServices");
  const format = useFormatter();

  if (!rate) {
    return null;
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full sm:max-w-md">
        <SheetHeader>
          <SheetTitle>{t("detail.title")}</SheetTitle>
          <SheetDescription className="font-mono text-xs">{rate.id}</SheetDescription>
        </SheetHeader>
        <dl className="mt-6 space-y-4 text-sm">
          <DetailRow
            label={t("col.service")}
            value={tPortal(portalServiceMessageKey(portalServiceKeyFromRate(rate)))}
          />
          <DetailRow label={t("col.region")} value={getRegionLabel(rate.regionId)} />
          <DetailRow label={t("col.meter")} value={t(`meters.${rate.meterKey}`)} />
          <DetailRow label={t("col.unit")} value={rate.unit} />
          <DetailRow label={t("field.rateBasis")} value={rate.rateBasis} />
          <DetailRow
            label={t("col.rate")}
            value={`${formatTableRateCompact(displayCurrency, rate.rateBasis)} (${rate.rateBasis})`}
          />
          <div>
            <dt className="text-muted-foreground-xs text-xs">{t("col.chargeType")}</dt>
            <dd className="mt-1">
              <Badge variant="light" color={chargeColor(rate.chargeType)} size="sm">
                {t(`chargeTypes.${rate.chargeType}`)}
              </Badge>
            </dd>
          </div>
          <div>
            <dt className="text-muted-foreground-xs text-xs">{t("col.status")}</dt>
            <dd className="mt-1">
              <Badge variant="light" color={statusColor(rate.status)} size="sm">
                {t(`status.${rate.status}`)}
              </Badge>
            </dd>
          </div>
          <DetailRow
            label={t("col.effective")}
            value={format.dateTime(new Date(rate.effectiveFrom), { dateStyle: "medium" })}
          />
          <DetailRow
            label={t("detail.lastUpdated")}
            value={format.dateTime(new Date(rate.updatedAt), {
              dateStyle: "medium",
              timeStyle: "short",
            })}
          />
        </dl>
      </SheetContent>
    </Sheet>
  );
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-muted-foreground-xs text-xs">{label}</dt>
      <dd className="mt-0.5 font-medium break-all text-gray-800 dark:text-white/90">{value}</dd>
    </div>
  );
}