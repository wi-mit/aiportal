"use client";

import DashboardPageHero from "@/components/common/dashboard-page-hero";
import ComponentCard from "@/components/common/component-card";
import { Link } from "@/i18n/navigation";
import { appPrimaryButtonClass } from "@/components/common/app-button-classes";
import { Button } from "@/components/ui/button";
import { useTranslations } from "next-intl";

export default function MlServiceCreateReadOnlyNotice() {
  const t = useTranslations("mlService.listing");
  const tSidebar = useTranslations("sidebar.items");

  return (
    <div className="pb-2">
      <DashboardPageHero
        breadcrumbLabel={t("breadcrumbLabel")}
        crumbs={[
          { label: t("crumbs.home"), href: "/" },
          { label: tSidebar("aiModels") },
          { label: t("crumbs.mlService"), href: "/infrastructure/ml-service" },
        ]}
        title={t("create")}
        subtitle={t("earlyAccessBanner")}
      />
      <ComponentCard title={t("earlyAccessLocked")}>
        <p className="text-muted-foreground-sm mb-4">{t("earlyAccessBanner")}</p>
        <Link href="/infrastructure/ml-service">
          <Button type="button" className={appPrimaryButtonClass}>
            {t("backToListing")}
          </Button>
        </Link>
      </ComponentCard>
    </div>
  );
}