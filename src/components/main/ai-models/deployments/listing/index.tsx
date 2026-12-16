"use client";

import { appHeroPrimaryActionClass } from "@/components/common/app-button-classes";
import DashboardPageHero from "@/components/common/dashboard-page-hero";
import { Link } from "@/i18n/navigation";
import { PlusIcon } from "@/icons";
import { useTranslations } from "next-intl";
import DeploymentsListingPanel from "./deployments-listing-panel";

export default function DeploymentsListingPage() {
  const t = useTranslations("aiModels.deployments.listing");
  const tHub = useTranslations("aiModels.modelService.hub");

  return (
    <div className="pb-2">
      <DashboardPageHero
        breadcrumbLabel={tHub("breadcrumbLabel")}
        crumbs={[
          { label: tHub("crumbs.home"), href: "/" },
          { label: tHub("crumbs.modelAsService") },
          { label: tHub("crumbs.modelService") },
        ]}
        title={t("title")}
        subtitle={t("subtitle")}
        action={
          <Link href="/ai-models/deployments/create" className={appHeroPrimaryActionClass}>
            <PlusIcon className="size-4" />
            {t("deployModel")}
          </Link>
        }
      />
      <DeploymentsListingPanel />
    </div>
  );
}