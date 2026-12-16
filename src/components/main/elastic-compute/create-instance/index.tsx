"use client";

import DashboardPageHero from "@/components/common/dashboard-page-hero";
import SectionCard from "@/components/common/section-card";
import WizardStepper from "@/components/common/wizard-stepper";
import KpiStrip from "@/components/main/shared/kpi-strip";
import { useTranslations } from "next-intl";
import type { WizardStep } from "@/components/common/wizard-stepper";
import WizardSummaryAside from "@/components/common/wizard-summary-aside";
import InstanceSummaryPanel from "./instance-summary-panel";
import ReviewConfigurationForm from "./review-configuration-form";

export default function CreateElasticInstance() {
  const t = useTranslations("createElasticInstance");

  const steps: WizardStep[] = [
    { id: "basics", label: t("steps.basics"), status: "complete" },
    { id: "compute", label: t("steps.compute"), status: "complete" },
    { id: "networking", label: t("steps.networking"), status: "complete" },
    { id: "review", label: t("steps.review"), status: "current" },
  ];

  return (
    <div className="pb-2">
      <DashboardPageHero
        breadcrumbLabel={t("breadcrumbLabel")}
        crumbs={[
          { label: t("crumbs.home"), href: "/" },
          { label: t("crumbs.elasticCompute"), href: "/elastic-compute/create-instance" },
          { label: t("crumbs.create") },
        ]}
        title={t("title")}
        subtitle={t("subtitle")}
      />

      <WizardStepper
        steps={steps}
        aria-label={t("stepperLabel")}
        className="-mt-2"
      />

      <KpiStrip />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3 xl:items-stretch">
        <div className="xl:col-span-2">
          <SectionCard
            title={t("review.sectionTitle")}
            headerAside={
              <span className="text-sm text-gray-400 dark:text-gray-500">
                {t("review.changesSaved")}
              </span>
            }
          >
            <ReviewConfigurationForm />
          </SectionCard>
        </div>
        <InstanceSummaryPanel />
      </div>
    </div>
  );
}
