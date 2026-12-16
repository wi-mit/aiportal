"use client";

import { useTranslations } from "next-intl";

export default function WorkloadTableCardHeader() {
  const t = useTranslations("infrastructureOverview.workloads");

  return (
    <div className="px-6 py-5">
      <h3 className="text-lg font-semibold text-brand-emphasis">
        {t("title")}
      </h3>
    </div>
  );
}
