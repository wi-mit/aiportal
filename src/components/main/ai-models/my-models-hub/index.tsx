"use client";

import DashboardPageHero from "@/components/common/dashboard-page-hero";
import { appHeroPrimaryActionClass } from "@/components/common/app-button-classes";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Link, useRouter } from "@/i18n/navigation";
import { LayerIcon, PlusIcon, ServerStackIcon } from "@/icons";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import DeploymentsListingPanel from "../deployments/listing/deployments-listing-panel";
import RegisteredModelsPanel from "../customer-models/registered-models-panel";

const TAB_KEYS = ["deployments", "registered"] as const;
type MyModelsTab = (typeof TAB_KEYS)[number];

function isMyModelsTab(v: string | null): v is MyModelsTab {
  return v !== null && (TAB_KEYS as readonly string[]).includes(v);
}

export default function MyModelsHub() {
  const t = useTranslations("aiModels.myModels.hub");
  const tDeploy = useTranslations("aiModels.deployments.listing");
  const tListing = useTranslations("aiModels.myModels.listing");
  const router = useRouter();
  const searchParams = useSearchParams();
  const tabParam = searchParams.get("tab");
  const activeTab: MyModelsTab = isMyModelsTab(tabParam) ? tabParam : "deployments";

  function setTab(tab: MyModelsTab) {
    router.replace(`/ai-models/my-models?tab=${tab}`);
  }

  const heroAction =
    activeTab === "deployments" ? (
      <Link href="/ai-models/deployments/create" className={appHeroPrimaryActionClass}>
        <PlusIcon className="size-4" />
        {tDeploy("deployModel")}
      </Link>
    ) : (
      <Link href="/ai-models/my-models/create" className={appHeroPrimaryActionClass}>
        <PlusIcon className="size-4" />
        {tListing("registerModel")}
      </Link>
    );

  return (
    <div className="pb-2">
      <DashboardPageHero
        breadcrumbLabel={t("breadcrumbLabel")}
        crumbs={[
          { label: t("crumbs.home"), href: "/" },
          { label: t("crumbs.modelService"), href: "/ai-models" },
          { label: t("crumbs.myModels") },
        ]}
        title={t("title")}
        subtitle={t("subtitle")}
        action={heroAction}
      />

      <Tabs
        value={activeTab}
        onValueChange={(v) => v && setTab(v as MyModelsTab)}
        className="gap-5"
      >
        <TabsList variant="line" className="h-auto w-full flex-wrap justify-start sm:w-auto">
          <TabsTrigger value="deployments" className="gap-1.5">
            <ServerStackIcon className="size-4" aria-hidden />
            {t("tabs.deployments")}
          </TabsTrigger>
          <TabsTrigger value="registered" className="gap-1.5">
            <LayerIcon className="size-4" aria-hidden />
            {t("tabs.registeredModels")}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="deployments" className="mt-0">
          <DeploymentsListingPanel />
        </TabsContent>
        <TabsContent value="registered" className="mt-0">
          <RegisteredModelsPanel />
        </TabsContent>
      </Tabs>
    </div>
  );
}