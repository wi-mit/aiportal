"use client";

import DashboardPageHero from "@/components/common/dashboard-page-hero";
import { appHeroPrimaryActionClass } from "@/components/common/app-button-classes";
import { Button } from "@/components/ui/button";
import { PlusIcon } from "@/icons";
import { useTranslations } from "next-intl";
import DataCentersTable from "./data-centers-table";
import DataCentersToolbar from "./data-centers-toolbar";
import SelectedDataCenterPanel from "./selected-data-center-panel";

export default function ManageDataCenters() {
  const t = useTranslations("manageDataCenters");

  return (
    <div className="pb-2">
      <DashboardPageHero
        breadcrumbLabel={t("breadcrumbLabel")}
        crumbs={[
          { label: t("crumbs.home"), href: "/" },
          { label: t("crumbs.infrastructure"), href: "/" },
          { label: t("crumbs.dataCenters") },
        ]}
        title={t("title")}
        subtitle={t("subtitle")}
        action={
          <Button type="button" className={appHeroPrimaryActionClass}>
            <PlusIcon className="size-4" />
            {t("addDataCenter")}
          </Button>
        }
      />

      <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-3">
        <div className="flex min-w-0 flex-col gap-4 xl:col-span-2">
          <DataCentersToolbar />
          <DataCentersTable />
        </div>
        <SelectedDataCenterPanel />
      </div>
    </div>
  );
}
