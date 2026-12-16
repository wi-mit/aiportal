"use client";

import BillingCurrencyIcon from "@/components/common/billing-currency-icon";
import { Field, FieldLabel } from "@/components/ui/field";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  SUPPORTED_BILLING_CURRENCIES,
  type BillingCurrency,
} from "@/lib/billing-currency";
import { useTranslations } from "next-intl";

interface BillingCurrencyFieldProps {
  value: BillingCurrency;
  onChange: (currency: BillingCurrency) => void;
}

export default function BillingCurrencyField({ value, onChange }: BillingCurrencyFieldProps) {
  const t = useTranslations("billing.settings");

  return (
    <Field>
      <FieldLabel>{t("currencyField")}</FieldLabel>
      <Select value={value} onValueChange={(v) => v && onChange(v as BillingCurrency)}>
        <SelectTrigger className="w-full max-w-xs">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {SUPPORTED_BILLING_CURRENCIES.map(({ code, labelKey }) => (
            <SelectItem key={code} value={code}>
              <span className="flex items-center gap-2">
                <BillingCurrencyIcon currency={code} className="size-4 shrink-0" />
                {t(`currencyOption.${labelKey}`)}
              </span>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <p className="mt-1.5 text-muted-foreground-xs">{t("currencyDescription")}</p>
    </Field>
  );
}