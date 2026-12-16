"use client";

import ComponentCard from "@/components/common/component-card";
import { EnvelopeIcon } from "@/icons";
import { useTranslations } from "next-intl";
import type { SupportContactCardProps } from "./types";

export default function SupportContactCard({
  email,
  team,
}: SupportContactCardProps) {
  const t = useTranslations("support.contact");

  return (
    <ComponentCard title={t("title")} desc={t("description")}>
      <div className="flex items-start gap-3">
        <span className="text-icon-emphasis mt-0.5 shrink-0 [&>svg]:size-5">
          <EnvelopeIcon />
        </span>
        <div className="min-w-0">
          <p className="text-sm font-medium text-gray-800 dark:text-white/90">
            {team}
          </p>
          <a
            href={`mailto:${email}`}
            className="text-sm font-medium text-brand-500 hover:text-brand-600"
          >
            {email}
          </a>
          <p className="text-muted-foreground-sm mt-1 text-sm">{t("hours")}</p>
        </div>
      </div>
    </ComponentCard>
  );
}
