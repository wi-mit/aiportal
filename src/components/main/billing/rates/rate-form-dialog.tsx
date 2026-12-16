"use client";

import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { MOCK_REGIONS } from "@/components/main/infrastructure/gpu-instances/mock/catalog";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { usdToMinor } from "../lib/money";
import {
  PORTAL_BILLING_SERVICES,
  PORTAL_RATE_PRESETS,
  portalServiceKeyFromRate,
  portalServiceMessageKey,
  type PortalBillingService,
} from "../lib/service-labels";
import type { BillingRate, BillingRateStatus, ChargeType } from "../mock/types";
import { useBillingStore } from "../hooks/use-billing-store";

const CHARGE_TYPES: ChargeType[] = ["compute", "inference"];

const STATUS_OPTIONS: BillingRateStatus[] = ["active", "scheduled", "deprecated"];

interface RateFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editing: BillingRate | null;
  onSave: (rate: BillingRate) => void;
}

function applyPortalPreset(portal: PortalBillingService) {
  const preset = PORTAL_RATE_PRESETS[portal];
  return {
    serviceType: preset.serviceType,
    meterKey: preset.meterKey,
    unit: preset.unit,
    rateBasis: preset.rateBasis,
    chargeType: preset.chargeType,
  };
}

export default function RateFormDialog({
  open,
  onOpenChange,
  editing,
  onSave,
}: RateFormDialogProps) {
  const { state } = useBillingStore();
  const t = useTranslations("billing.rates");
  const tPortal = useTranslations("billing.portalServices");
  const tCharge = useTranslations("billing.costUsage.chargeTypes");
  const tCommon = useTranslations("common");

  const [sku, setSku] = useState("");
  const [portalService, setPortalService] = useState<PortalBillingService>("gpu-as-service");
  const [serviceType, setServiceType] = useState(
    PORTAL_RATE_PRESETS["gpu-as-service"].serviceType,
  );
  const [meterKey, setMeterKey] = useState(PORTAL_RATE_PRESETS["gpu-as-service"].meterKey);
  const [regionId, setRegionId] = useState("aiportal-dso-dubai");
  const [unit, setUnit] = useState(PORTAL_RATE_PRESETS["gpu-as-service"].unit);
  const [rateBasis, setRateBasis] = useState(PORTAL_RATE_PRESETS["gpu-as-service"].rateBasis);
  const [amountUsd, setAmountUsd] = useState("");
  const [chargeType, setChargeType] = useState<ChargeType>("compute");
  const [status, setStatus] = useState<BillingRateStatus>("active");
  const [effectiveFrom, setEffectiveFrom] = useState("");

  const enabledRegions = MOCK_REGIONS.filter((r) => r.enabled);

  useEffect(() => {
    if (!open) return;
    if (editing) {
      const portal = portalServiceKeyFromRate(editing);
      setSku(editing.id);
      setPortalService(portal);
      setServiceType(editing.serviceType);
      setMeterKey(editing.meterKey);
      setRegionId(editing.regionId);
      setUnit(editing.unit);
      setRateBasis(editing.rateBasis);
      setAmountUsd(String(editing.unitRateMinor / 100));
      setChargeType(editing.chargeType);
      setStatus(editing.status);
      setEffectiveFrom(editing.effectiveFrom.slice(0, 10));
    } else {
      const preset = applyPortalPreset("gpu-as-service");
      setSku("");
      setPortalService("gpu-as-service");
      setServiceType(preset.serviceType);
      setMeterKey(preset.meterKey);
      setRegionId("aiportal-dso-dubai");
      setUnit(preset.unit);
      setRateBasis(preset.rateBasis);
      setAmountUsd("0");
      setChargeType(preset.chargeType);
      setStatus("active");
      setEffectiveFrom(new Date().toISOString().slice(0, 10));
    }
  }, [open, editing]);

  const handlePortalChange = (portal: PortalBillingService) => {
    setPortalService(portal);
    const preset = applyPortalPreset(portal);
    setServiceType(preset.serviceType);
    setMeterKey(preset.meterKey);
    setUnit(preset.unit);
    setRateBasis(preset.rateBasis);
    setChargeType(preset.chargeType);
  };

  const handleSave = () => {
    const id = editing?.id ?? sku.trim();
    const minor = usdToMinor(Number(amountUsd));
    if (!id || !unit.trim() || !rateBasis.trim() || !Number.isFinite(minor) || minor < 0) {
      return;
    }
    const effective = effectiveFrom
      ? new Date(`${effectiveFrom}T00:00:00.000Z`).toISOString()
      : new Date().toISOString();
    onSave({
      id,
      serviceType,
      meterKey,
      regionId,
      unit: unit.trim(),
      rateBasis: rateBasis.trim(),
      unitRateMinor: minor,
      currency: state.account.currency,
      chargeType,
      status,
      effectiveFrom: effective,
      updatedAt: new Date().toISOString(),
    });
    onOpenChange(false);
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className="flex h-full w-full flex-col gap-0 overflow-hidden p-0 sm:max-w-lg"
      >
        <SheetHeader className="border-b border-gray-200 px-6 py-5 pe-14 dark:border-gray-800">
          <SheetTitle className="text-brand-emphasis">
            {editing ? t("editTitle") : t("createTitle")}
          </SheetTitle>
        </SheetHeader>
        <div className="custom-scrollbar flex-1 space-y-4 overflow-y-auto px-6 py-5">
          <Field>
            <FieldLabel>{t("field.sku")}</FieldLabel>
            <Input
              value={sku}
              onChange={(e) => setSku(e.target.value)}
              placeholder={t("field.skuPlaceholder")}
              disabled={Boolean(editing)}
            />
          </Field>
          <Field>
            <FieldLabel>{t("field.service")}</FieldLabel>
            <Select
              items={PORTAL_BILLING_SERVICES.map((s) => ({
                value: s,
                label: tPortal(portalServiceMessageKey(s)),
              }))}
              value={portalService}
              onValueChange={(v) => v && handlePortalChange(v as PortalBillingService)}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {PORTAL_BILLING_SERVICES.map((s) => (
                  <SelectItem key={s} value={s}>
                    {tPortal(portalServiceMessageKey(s))}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
          <Field>
            <FieldLabel>{t("field.meter")}</FieldLabel>
            <p className="text-muted-foreground-sm text-sm">
              {t(`meters.${meterKey}` as "meters.gpuCompute")}
            </p>
          </Field>
          <Field>
            <FieldLabel>{t("field.region")}</FieldLabel>
            <Select
              items={enabledRegions.map((r) => ({ value: r.id, label: r.label }))}
              value={regionId}
              onValueChange={(v) => v && setRegionId(v)}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {enabledRegions.map((r) => (
                  <SelectItem key={r.id} value={r.id}>
                    {r.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
          <Field>
            <FieldLabel>{t("field.unit")}</FieldLabel>
            <Input value={unit} onChange={(e) => setUnit(e.target.value)} />
          </Field>
          <Field>
            <FieldLabel>{t("field.rateBasis")}</FieldLabel>
            <Input value={rateBasis} onChange={(e) => setRateBasis(e.target.value)} />
          </Field>
          <Field>
            <FieldLabel>{t("field.unitRate")}</FieldLabel>
            <Input
              type="number"
              step="0.0001"
              value={amountUsd}
              onChange={(e) => setAmountUsd(e.target.value)}
            />
          </Field>
          <Field>
            <FieldLabel>{t("field.chargeType")}</FieldLabel>
            <Select value={chargeType} onValueChange={(v) => v && setChargeType(v as ChargeType)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {CHARGE_TYPES.map((c) => (
                  <SelectItem key={c} value={c}>
                    {tCharge(c)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
          <Field>
            <FieldLabel>{t("field.status")}</FieldLabel>
            <Select value={status} onValueChange={(v) => v && setStatus(v as BillingRateStatus)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {STATUS_OPTIONS.map((s) => (
                  <SelectItem key={s} value={s}>
                    {t(`status.${s}`)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
          <Field>
            <FieldLabel>{t("field.effectiveFrom")}</FieldLabel>
            <Input
              type="date"
              value={effectiveFrom}
              onChange={(e) => setEffectiveFrom(e.target.value)}
            />
          </Field>
        </div>
        <SheetFooter className="border-t border-gray-200 px-6 py-4 dark:border-gray-800">
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            {tCommon("cancel")}
          </Button>
          <Button type="button" variant="brand" onClick={handleSave}>
            {t("save")}
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}