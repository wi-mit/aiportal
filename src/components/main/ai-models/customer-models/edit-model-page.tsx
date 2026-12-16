"use client";

import SectionCard from "@/components/common/section-card";
import { Link } from "@/i18n/navigation";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/utils";
import { useTranslations } from "next-intl";
import { useAiDeploymentsStore } from "../deployments/hooks/use-ai-deployments-store";
import AiPageLoading from "../shared/ai-page-loading";
import RegisterModelWizard from "./register-model-wizard";

interface EditModelPageProps {
  modelId: string;
}

export default function EditModelPage({ modelId }: EditModelPageProps) {
  const t = useTranslations("aiModels.myModels.edit");
  const { getCustomerModel, hydrated } = useAiDeploymentsStore();

  if (!hydrated) {
    return <AiPageLoading />;
  }

  const record = getCustomerModel(modelId);
  if (!record || record.status === "ARCHIVED") {
    return (
      <SectionCard title={t("notFoundTitle")} description={t("notFoundBody")}>
        <Link href="/ai-models/deployments" className={cn(buttonVariants({ variant: "outline" }))}>
          {t("back")}
        </Link>
      </SectionCard>
    );
  }

  return <RegisterModelWizard mode="edit" initialRecord={record} />;
}