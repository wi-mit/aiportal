"use client";

import SectionCard from "@/components/common/section-card";
import PrincipalPickerField from "@/components/main/paas-journeys/components/principal-picker-field";
import TagsField from "@/components/main/paas-journeys/components/tags-field";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Link } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import { useFormContext } from "react-hook-form";
import type { DeploymentWizardSchema } from "../../lib/schema";
import { deploymentWizardNestedSectionCardClassName } from "../deployment-wizard-section";

export default function DeploymentAccessStep() {
  const t = useTranslations("aiModels.deployments.wizard.detailsForm");
  const tAccess = useTranslations("aiModels.deployments.wizard.access");
  const { watch, setValue } = useFormContext<DeploymentWizardSchema>();

  return (
    <div className="space-y-4">
      <SectionCard
        title={t("sectionApiAccess")}
        compact
        className={deploymentWizardNestedSectionCardClassName}
      >
        <Alert variant="info" className="mb-3">
          <AlertDescription>{tAccess("keysHint")}</AlertDescription>
        </Alert>
        <p className="mb-3 text-muted-foreground-xs">{t("apiKeyPrincipalsHint")}</p>
        <PrincipalPickerField
          value={watch("apiKeyPrincipals") ?? []}
          onChange={(next) =>
            setValue("apiKeyPrincipals", next, { shouldDirty: true, shouldValidate: true })
          }
        />
        <p className="mt-3 text-muted-foreground-xs">
          {tAccess("quotasHint")}{" "}
          <Link href="/ai-models/budgets" className="font-medium text-brand-emphasis hover:underline">
            {tAccess("quotasLink")}
          </Link>
          . {t("apiKeysManageHint")}{" "}
          <Link href="/ai-models/api-keys" className="font-medium text-brand-emphasis hover:underline">
            {t("apiKeysManageLink")}
          </Link>
        </p>
      </SectionCard>

      <SectionCard
        title={t("sectionTags")}
        compact
        className={deploymentWizardNestedSectionCardClassName}
      >
        <TagsField
          id="deployment-tags"
          value={watch("tags") ?? []}
          onChange={(next) => setValue("tags", next, { shouldDirty: true })}
        />
      </SectionCard>
    </div>
  );
}