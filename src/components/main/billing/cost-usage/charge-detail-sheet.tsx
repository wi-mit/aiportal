"use client";

import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import type { BillingCurrency, UsageRecord } from "../mock/types";
import { formatTableMoney, formatTableRateMinor } from "../lib/demo-display";
import { portalServiceKeyFromUsage, portalServiceMessageKey } from "../lib/service-labels";
import { useFormatter, useTranslations } from "next-intl";

interface ChargeDetailSheetProps {
  record: UsageRecord | null;
  displayCurrency: BillingCurrency;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function ChargeDetailSheet({
  record,
  displayCurrency,
  open,
  onOpenChange,
}: ChargeDetailSheetProps) {
  const t = useTranslations("billing.costUsage.chargeDetail");
  const tPortal = useTranslations("billing.portalServices");
  const format = useFormatter();
  if (!record) {
    return null;
  }
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full sm:max-w-md">
        <SheetHeader>
          <SheetTitle>{t("title")}</SheetTitle>
        </SheetHeader>
        <dl className="mt-6 space-y-3 text-sm">
          <Row label={t("resource")} value={record.resourceNameSnapshot} />
          <Row label={t("resourceId")} value={record.resourceId} />
          <Row
            label={t("service")}
            value={tPortal(portalServiceMessageKey(portalServiceKeyFromUsage(record)))}
          />
          <Row label={t("meter")} value={record.meterType} />
          <Row label={t("quantity")} value={`${record.quantity} ${record.unit}`} />
          <Row
            label={t("rate")}
            value={formatTableRateMinor(displayCurrency, record.rateBasis)}
          />
          <Row label={t("amount")} value={formatTableMoney(displayCurrency)} />
          <Row label={t("status")} value={record.recordStatus} />
          <Row
            label={t("interval")}
            value={`${format.dateTime(new Date(record.usageStart), {
              dateStyle: "medium",
              timeStyle: "short",
            })} – ${format.dateTime(new Date(record.usageEnd), {
              dateStyle: "medium",
              timeStyle: "short",
            })}`}
          />
        </dl>
      </SheetContent>
    </Sheet>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-muted-foreground-xs text-xs">{label}</dt>
      <dd className="font-medium break-all">{value}</dd>
    </div>
  );
}