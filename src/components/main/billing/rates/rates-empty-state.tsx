"use client";

import { appHeroPrimaryActionClass } from "@/components/common/app-button-classes";
import { Button } from "@/components/ui/button";
import BillingCurrencyIcon from "@/components/common/billing-currency-icon";
import { useClientBillingCurrency } from "@/components/main/billing/hooks/use-client-billing-currency";
import { PlusIcon } from "@/icons";
import { useTranslations } from "next-intl";

interface RatesEmptyStateProps {
  onCreate: () => void;
}

export default function RatesEmptyState({ onCreate }: RatesEmptyStateProps) {
  const t = useTranslations("billing.rates.emptyState");
  const currency = useClientBillingCurrency();

  return (
    <section className="flex flex-col items-center justify-center rounded-md border border-dashed border-gray-300 bg-white px-6 py-16 text-center dark:border-gray-700 dark:bg-white/3">
      <span className="text-icon-emphasis mb-4">
        <BillingCurrencyIcon currency={currency} className="size-12" />
      </span>
      <h2 className="text-lg font-semibold text-gray-900 dark:text-white/90">{t("title")}</h2>
      <p className="mt-2 max-w-md text-muted-foreground-sm">{t("body")}</p>
      <Button type="button" variant="brand" className={`${appHeroPrimaryActionClass} mt-6`} onClick={onCreate}>
        <PlusIcon className="size-4" />
        {t("create")}
      </Button>
    </section>
  );
}