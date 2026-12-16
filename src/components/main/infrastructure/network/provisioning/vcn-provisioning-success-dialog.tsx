"use client";

import {
  appBrandOutlineButtonClass,
  appPrimaryButtonClass,
} from "@/components/common/app-button-classes";
import ProvisioningSuccessDialog from "@/components/common/provisioning/provisioning-success-dialog";
import { Link } from "@/i18n/navigation";
import { EyeIcon, ListIcon } from "@/icons";
import { getCompartmentLabel } from "@/components/main/compute/lib/compartments";
import type { VcnRecord } from "../mock/types";
import { formatVcnCidrDisplay } from "../lib/vcn-cidr";
import VcnStatusBadge from "../shared/vcn-status-badge";
import { cn } from "@/utils";
import { useTranslations } from "next-intl";

interface VcnProvisioningSuccessDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  vcn: VcnRecord;
  vcnId: string;
}

export default function VcnProvisioningSuccessDialog({
  open,
  onOpenChange,
  vcn,
  vcnId,
}: VcnProvisioningSuccessDialogProps) {
  const t = useTranslations("network.provisioning");
  return (
    <ProvisioningSuccessDialog
      open={open}
      onOpenChange={onOpenChange}
      title={t("successDialogTitle")}
      description={t("successDialogBody")}
      rows={[
        { label: t("summary.name"), value: vcn.displayName },
        { label: t("summary.technicalName"), value: vcn.name },
        {
          label: t("summary.compartment"),
          value: getCompartmentLabel(vcn.compartmentId),
        },
        { label: t("summary.cidr"), value: formatVcnCidrDisplay(vcn) },
        {
          label: t("successDialogStatus"),
          value: <VcnStatusBadge status={vcn.lifecycleStatus} />,
        },
      ]}
      footer={
        <>
          <Link
            href={`/infrastructure/network/${vcnId}`}
            className={cn(appPrimaryButtonClass, "w-full justify-center sm:w-auto")}
            onClick={() => onOpenChange(false)}
          >
            <EyeIcon className="size-4" aria-hidden />
            {t("viewVcn")}
          </Link>
          <Link
            href="/infrastructure/network"
            className={cn(appBrandOutlineButtonClass, "w-full justify-center sm:w-auto")}
            onClick={() => onOpenChange(false)}
          >
            <ListIcon className="size-4" aria-hidden />
            {t("backToListing")}
          </Link>
        </>
      }
    />
  );
}