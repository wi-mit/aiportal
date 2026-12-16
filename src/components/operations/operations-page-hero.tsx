"use client";

import DashboardPageHero, {
  type DashboardHeroCrumb,
} from "@/components/common/dashboard-page-hero";
import { cn } from "@/utils";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";

export default function OperationsPageHero({
  title,
  subtitle,
  crumbs,
  action,
  bleed = true,
  className,
}: {
  title: string;
  subtitle?: string;
  crumbs: DashboardHeroCrumb[];
  action?: ReactNode;
  bleed?: boolean;
  className?: string;
}) {
  const t = useTranslations("operations.common");

  return (
    <DashboardPageHero
      breadcrumbLabel={t("breadcrumbLabel")}
      crumbs={crumbs}
      title={title}
      subtitle={subtitle}
      action={action}
      bleed={bleed}
      className={cn("mb-4 pb-5", className)}
    />
  );
}
