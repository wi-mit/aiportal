import DashboardPageHero from "@/components/common/dashboard-page-hero";
import ComponentCard from "@/components/common/component-card";
import { getTranslations } from "next-intl/server";

type AiComingSoonScreenProps = {
  title: string;
  descriptionKey?: "default" | "modelServing" | "managedAi" | "mlService";
  crumbs: { label: string; href?: string }[];
};

export default async function AiComingSoonScreen({
  title,
  descriptionKey = "default",
  crumbs,
}: AiComingSoonScreenProps) {
  const t = await getTranslations("aiModels.comingSoon");

  return (
    <div className="pb-2">
      <DashboardPageHero
        breadcrumbLabel={t("breadcrumbLabel")}
        crumbs={crumbs}
        title={title}
        bleed
        className="mb-4 pb-5"
      />
      <ComponentCard title={t("cardTitle")} desc={t("cardDesc")}>
        <p className="text-sm text-muted-foreground">{t(`body.${descriptionKey}`)}</p>
      </ComponentCard>
    </div>
  );
}