"use client";

import {
  appBrandOutlineButtonClass,
  appPrimaryButtonClass,
} from "@/components/common/app-button-classes";
import ProvisioningSuccessDialog from "@/components/common/provisioning/provisioning-success-dialog";
import { Link } from "@/i18n/navigation";
import { EyeIcon, ListIcon } from "@/icons";
import { cn } from "@/utils";
import { useTranslations } from "next-intl";
import type { HarnessDeploymentRecord } from "../mock/types";
import HarnessStatusBadge from "../shared/harness-status-badge";

interface HarnessProvisioningSuccessDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  record: HarnessDeploymentRecord;
  deploymentId: string;
}

export default function HarnessProvisioningSuccessDialog({
  open,
  onOpenChange,
  record,
  deploymentId,
}: HarnessProvisioningSuccessDialogProps) {
  const t = useTranslations("aiModels.modelServing.harness.provisioning");
  const tList = useTranslations("aiModels.modelServing.harness.listing");
  return (
    <ProvisioningSuccessDialog
      open={open}
      onOpenChange={onOpenChange}
      title={t("successDialogTitle")}
      description={t("successDialogBody")}
      rows={[
        { label: t("summary.name"), value: record.name },
        { label: t("summary.endpoint"), value: record.endpointUrl },
        { label: t("summary.compartment"), value: record.compartmentLabel },
        {
          label: t("successDialogStatus"),
          value: <HarnessStatusBadge status={record.status} />,
        },
      ]}
      footer={
        <>
          <Link
            href={`/ai-models/agentic-harness/${deploymentId}`}
            className={cn(appPrimaryButtonClass, "w-full justify-center sm:w-auto")}
            onClick={() => onOpenChange(false)}
          >
            <EyeIcon className="size-4" aria-hidden />
            {t("viewDeployment")}
          </Link>
          <Link
            href="/ai-models/agentic-harness"
            className={cn(appBrandOutlineButtonClass, "w-full justify-center sm:w-auto")}
            onClick={() => onOpenChange(false)}
          >
            <ListIcon className="size-4" aria-hidden />
            {tList("breadcrumbLabel")}
          </Link>
        </>
      }
    />
  );
}