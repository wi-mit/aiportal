"use client";

import { useTranslations } from "next-intl";

export default function FaultDomainReadonly() {
  const t = useTranslations("compute.wizard.basic");

  return (
    <p className="text-sm text-gray-800 dark:text-white/90">
      <span className="font-semibold">{t("faultDomainLabel")}:</span>{" "}
      <span className="text-muted-foreground-sm">{t("faultDomainManagedValue")}</span>
    </p>
  );
}