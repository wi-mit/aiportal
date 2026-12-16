"use client";

import SectionCard from "@/components/common/section-card";
import DetailPairGrid from "@/components/main/infrastructure/gpu-instances/details/shared/detail-pair-grid";
import CopyInline from "@/components/main/infrastructure/gpu-instances/details/shared/copy-inline";
import { useTranslations } from "next-intl";
import type { FileSystemExportRecord, FileSystemRecord, MountTargetRecord } from "../mock/types";

interface FileSystemAccessTabProps {
  record: FileSystemRecord;
  primaryExport?: FileSystemExportRecord;
  primaryMountTarget?: MountTargetRecord;
}

export default function FileSystemAccessTab({
  record,
  primaryExport,
  primaryMountTarget,
}: FileSystemAccessTabProps) {
  const t = useTranslations("fileSystems.details");
  const tList = useTranslations("fileSystems.listing");
  const nfsEndpoint = record.nfsEndpoint ?? primaryMountTarget?.privateIpv4;

  return (
    <div className="space-y-6">
      <SectionCard
        title={t("mountInstructionsTitle")}
        description={t("mountDisclaimer")}
      >
        <ol className="list-decimal space-y-2 ps-5 text-sm text-muted-foreground-sm">
          <li>{t("mountStep1")}</li>
          <li>{t("mountStep2")}</li>
          <li>{t("mountStep3")}</li>
          <li>{t("mountStep4")}</li>
          <li>{t("mountStep5")}</li>
          <li>{t("mountStep6")}</li>
        </ol>
      </SectionCard>

      <SectionCard title={t("overview.storageConnectivity")}>
        <DetailPairGrid
          pairs={[
            {
              label: t("nfsEndpoint"),
              value: nfsEndpoint ? <CopyInline value={nfsEndpoint} /> : tList("notAvailable"),
            },
            {
              label: t("exportPath"),
              value: primaryExport?.exportPath ?? tList("notConfigured"),
            },
            {
              label: t("connectionType"),
              value:
                record.connectionType === "direct"
                  ? t("directConnectivity")
                  : t("crossConnect"),
            },
          ]}
        />
      </SectionCard>
    </div>
  );
}