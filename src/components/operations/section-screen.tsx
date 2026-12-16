import DashboardPageHero from "@/components/common/dashboard-page-hero";
import ComponentCard from "@/components/common/component-card";
import { platformPageCrumbs } from "@/components/operations/operations-crumbs";
import { getTranslations } from "next-intl/server";

export default async function OpsSectionScreen({ title }: { title: string }) {
  const t = await getTranslations("operations.common");

  return (
    <div className="pb-2">
      <DashboardPageHero
        breadcrumbLabel={t("breadcrumbLabel")}
        crumbs={platformPageCrumbs(t("crumbs.home"), title)}
        title={title}
        bleed
        className="mb-4 pb-5"
      />
      <ComponentCard title={t("placeholderCardTitle")} desc={t("placeholderCardDesc")}>
        <p className="text-sm text-gray-500 dark:text-gray-400">{t("placeholderBody")}</p>
      </ComponentCard>
    </div>
  );
}
