"use client";

import {
  appBrandOutlineButtonClass,
} from "@/components/common/app-button-classes";
import DashboardPageHero from "@/components/common/dashboard-page-hero";
import { Link } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import ScanForm from "./scan-form";

export default function ManagedAiScanPage() {
  const t = useTranslations("aiModels.managedAi");
  const tScan = useTranslations("aiModels.managedAi.scan");
  const tSidebar = useTranslations("sidebar.items");
  return (
    <div className="pb-2">
      <DashboardPageHero
        breadcrumbLabel={tScan("crumbs.scan")}
        crumbs={[
          { label: t("crumbs.home"), href: "/" },
          { label: tSidebar("managedAi"), href: "/ai-models/managed-ai" },
          { label: tScan("crumbs.scan") },
        ]}
        title={tScan("title")}
        subtitle={tScan("desc")}
        action={
          <Link href="/ai-models/managed-ai" className={appBrandOutlineButtonClass}>
            {tScan("backToHub")}
          </Link>
        }
      />
      <ScanForm />
    </div>
  );
}