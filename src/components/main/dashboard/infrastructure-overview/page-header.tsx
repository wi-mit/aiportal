"use client";

import DashboardPageHero from "@/components/common/dashboard-page-hero";
import { appHeroPrimaryActionClass } from "@/components/common/app-button-classes";
import { Link } from "@/i18n/navigation";
import { PlusIcon } from "@/icons";
import { useTranslations } from "next-intl";

export default function InfrastructurePageHeader() {
  const t = useTranslations("infrastructureOverview");

  return (
    <DashboardPageHero
      breadcrumbLabel={t("breadcrumbLabel")}
      crumbs={[
        { label: t("breadcrumbDashboard"), href: "/" },
        { label: t("breadcrumbHome") },
      ]}
      title={t("title")}
      subtitle={t("subtitle")}
      action={
        <Link
          href="/compute/instances/create"
          className={appHeroPrimaryActionClass}
        >
          <PlusIcon className="size-4" />
          {t("createInstance")}
        </Link>
      }
    />
  );
}
