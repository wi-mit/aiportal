"use client";

import { DollarIcon } from "@/icons";
import { UaeDirhamIcon } from "@/icons/uae-dirham";
import type { BillingCurrency } from "@/lib/billing-currency";
import type { IconProps } from "@/icons";

interface BillingCurrencyIconProps extends IconProps {
  currency: BillingCurrency;
}

export default function BillingCurrencyIcon({
  currency,
  ...props
}: BillingCurrencyIconProps) {
  if (currency === "AED") {
    return <UaeDirhamIcon {...props} />;
  }
  return <DollarIcon {...props} />;
}